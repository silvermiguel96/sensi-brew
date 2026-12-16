import { motion } from 'framer-motion'
import { Beer, X } from 'lucide-react'

/** "No results" panel with an optional button to clear search and filters. */
export function EmptyState({
  message,
  criteria,
  hasFilters,
  onClear,
}: {
  message: string
  criteria?: string | null
  hasFilters: boolean
  onClear: () => void
}) {
  const title = criteria
    ? criteria.startsWith('«')
      ? `Sin resultados para ${criteria}`
      : `Sin resultados en ${criteria}`
    : 'Sin resultados'

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-panel rounded-2xl py-16 text-center"
    >
      <Beer className="mx-auto h-10 w-10 text-sb-accent/70" aria-hidden />
      <p className="mt-3 text-lg font-semibold text-sb-text">{title}</p>
      <p className="mt-1 px-4 text-base text-sb-muted">{message}</p>
      {hasFilters && (
        <button type="button" onClick={onClear} className="btn-accent mt-5 min-h-11 px-5 py-2.5 text-base">
          <X className="h-4 w-4" aria-hidden />
          Limpiar búsqueda y filtros
        </button>
      )}
    </motion.div>
  )
}
