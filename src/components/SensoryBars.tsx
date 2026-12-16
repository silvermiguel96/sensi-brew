import type { SensoryIntensity } from '../types/beer'
import { motion, useReducedMotion } from 'framer-motion'

const AXES: Array<{ key: keyof SensoryIntensity; label: string }> = [
  { key: 'bitterness', label: 'Amargor' },
  { key: 'malt', label: 'Malta' },
  { key: 'hops', label: 'Lúpulo' },
  { key: 'body', label: 'Cuerpo' },
  { key: 'carbonation', label: 'Carbonatación' },
  { key: 'fruityEsters', label: 'Ésteres' },
]

/** Sensory intensity as 0–5 "thermometers" (readable list, no chart library). */
export function SensoryBars({
  intensity,
  color,
}: {
  intensity: SensoryIntensity
  /** Fill color of the active segments (the beer's SRM color). */
  color: string
}) {
  const reduceMotion = useReducedMotion()

  return (
    <ul className="space-y-3">
      {AXES.map((axis) => {
        const value = intensity[axis.key]
        return (
          <li
            key={axis.key}
            className="flex items-center gap-3"
            aria-label={`${axis.label}: ${value} de 5`}
          >
            <span className="w-28 shrink-0 text-sm font-medium text-sb-body">{axis.label}</span>
            <span className="flex flex-1 gap-1" aria-hidden>
              {Array.from({ length: 5 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="h-3 flex-1 rounded-sm border border-sb-border-strong"
                  style={
                    value > i
                      ? {
                          background: `linear-gradient(to right, ${color} ${Math.min(1, value - i) * 100}%, transparent 0)`,
                        }
                      : undefined
                  }
                  initial={reduceMotion ? false : { scaleY: 0.2, opacity: 0 }}
                  whileInView={{ scaleY: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ duration: 0.4, delay: i * 0.06, ease: [0.25, 1, 0.5, 1] }}
                />
              ))}
            </span>
            <span className="w-8 shrink-0 text-right text-sm font-semibold text-sb-text tabular-nums">
              {value}/5
            </span>
          </li>
        )
      })}
    </ul>
  )
}
