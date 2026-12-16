import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, MessageSquare, X } from 'lucide-react'
import {
  submitFeedback,
  type FeedbackType,
} from '../lib/firebase'

const MIN_CHARS = 5
const MAX_CHARS = 1000
const SUCCESS_CLOSE_MS = 1500

const FEEDBACK_TYPES: { value: FeedbackType; label: string }[] = [
  { value: 'comment', label: 'Comentario' },
  { value: 'suggestion', label: 'Sugerencia' },
  { value: 'recommendation', label: 'Recomendación' },
]

type Status = 'idle' | 'sending' | 'success' | 'error'

/**
 * Floating feedback button + dialog. Firebase loads only when the user submits.
 * Sits above the InstallToast strip (bottom-24) to avoid overlap.
 */
export function FeedbackWidget() {
  const reduceMotion = useReducedMotion()
  const location = useLocation()
  const titleId = useId()
  const descId = useId()
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [type, setType] = useState<FeedbackType>('comment')
  const [honeypot, setHoneypot] = useState('')
  const [openedAt, setOpenedAt] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const trimmed = message.trim()
  const canSubmit =
    status !== 'sending' &&
    status !== 'success' &&
    trimmed.length >= MIN_CHARS &&
    trimmed.length <= MAX_CHARS

  const close = () => {
    if (status === 'sending') return
    setOpen(false)
  }

  const openDialog = () => {
    setMessage('')
    setType('comment')
    setHoneypot('')
    setOpenedAt(Date.now())
    setStatus('idle')
    setErrorMessage('')
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen((wasOpen) => {
        // Don't close while a write is in flight.
        if (status === 'sending') return wasOpen
        return false
      })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, status])

  useEffect(() => {
    if (!open) return
    const id = window.setTimeout(() => textareaRef.current?.focus(), 50)
    return () => window.clearTimeout(id)
  }, [open])

  useEffect(() => {
    if (status !== 'success') return
    const id = window.setTimeout(() => setOpen(false), SUCCESS_CLOSE_MS)
    return () => window.clearTimeout(id)
  }, [status])

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return

    setStatus('sending')
    setErrorMessage('')
    try {
      await submitFeedback({
        message: trimmed,
        type,
        page: location.pathname.slice(0, 200) || '/',
        openedAt,
        honeypot,
      })
      setStatus('success')
    } catch {
      setStatus('error')
      setErrorMessage(
        'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.',
      )
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={openDialog}
        aria-label="Enviar feedback"
        className="fixed right-4 z-50 grid h-12 w-12 place-items-center rounded-full bg-sb-brand text-sb-on-brand shadow-lg transition-colors hover:bg-sb-brand-hover focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
        style={{
          bottom: 'calc(6rem + env(safe-area-inset-bottom, 0px))',
        }}
      >
        <MessageSquare className="h-5 w-5" aria-hidden />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[60] flex items-end justify-center p-4 sm:items-center"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label="Cerrar diálogo de feedback"
              className="absolute inset-0 bg-zinc-950/60"
              onClick={close}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={descId}
              initial={reduceMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
              transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
              className="glass-panel relative z-10 w-full max-w-md rounded-2xl p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id={titleId} className="text-lg font-semibold text-sb-title">
                    Enviar feedback
                  </h2>
                  <p id={descId} className="mt-1 text-sm text-sb-muted">
                    Cuéntanos qué mejorar o qué echas en falta.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  disabled={status === 'sending'}
                  aria-label="Cerrar"
                  className="shrink-0 rounded-full p-1 text-sb-muted transition-colors hover:text-sb-text focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none disabled:opacity-50"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>

              {status === 'success' ? (
                <div
                  role="status"
                  className="mt-6 flex flex-col items-center gap-2 py-6 text-center"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-sb-brand/15 text-sb-accent">
                    <Check className="h-5 w-5" aria-hidden />
                  </span>
                  <p className="text-base font-medium text-sb-title">
                    ¡Gracias por tu mensaje!
                  </p>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="mt-5 space-y-4">
                  <div
                    className="flex flex-wrap gap-2"
                    role="radiogroup"
                    aria-label="Tipo de feedback"
                  >
                    {FEEDBACK_TYPES.map((option) => {
                      const selected = type === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => setType(option.value)}
                          className={`min-h-10 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none ${
                            selected
                              ? 'bg-sb-brand/20 text-sb-accent'
                              : 'bg-sb-fill text-sb-muted hover:text-sb-text'
                          }`}
                        >
                          {option.label}
                        </button>
                      )
                    })}
                  </div>

                  <div>
                    <label htmlFor="feedback-message" className="sr-only">
                      Mensaje
                    </label>
                    <textarea
                      ref={textareaRef}
                      id="feedback-message"
                      name="message"
                      rows={5}
                      maxLength={MAX_CHARS}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Escribe tu mensaje (mínimo 5 caracteres)…"
                      className="glass-panel w-full resize-y rounded-2xl px-4 py-3 text-base text-sb-text placeholder:text-sb-muted focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
                      disabled={status === 'sending'}
                    />
                    <p className="mt-1.5 text-right text-xs text-sb-muted">
                      {trimmed.length}/{MAX_CHARS}
                    </p>
                  </div>

                  {/* Honeypot: hidden from humans, filled by naive bots */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] h-0 w-0 overflow-hidden opacity-0"
                  >
                    <label htmlFor="feedback-website">Sitio web</label>
                    <input
                      id="feedback-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  {status === 'error' && (
                    <p role="alert" className="text-sm text-sb-accent">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={!canSubmit}
                    className="btn-accent min-h-11 w-full px-5 py-2.5 text-base disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {status === 'sending' ? 'Enviando…' : 'Enviar'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
