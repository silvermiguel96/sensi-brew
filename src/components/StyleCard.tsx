import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import type { Beer } from '../types/beer'
import { formatRange } from '../lib/range'
import { srmMid, srmToColor } from '../lib/srm'
import { BeerGlass } from './BeerGlass'
import { DishIllustration } from './DishIllustration'

/** Wraps case-insensitive `query` matches of `text` in `<mark>` (no dependencies). */
function highlight(text: string, query?: string): ReactNode {
  const q = query?.trim()
  if (!q) return text
  const lower = text.toLowerCase()
  const needle = q.toLowerCase()
  const parts: ReactNode[] = []
  let i = 0
  let key = 0
  while (i < text.length) {
    const idx = lower.indexOf(needle, i)
    if (idx === -1) {
      parts.push(text.slice(i))
      break
    }
    if (idx > i) parts.push(text.slice(i, idx))
    parts.push(
      <mark key={key++} className="bg-transparent font-semibold text-sb-accent">
        {text.slice(idx, idx + needle.length)}
      </mark>,
    )
    i = idx + needle.length
  }
  return parts
}

interface StyleCardProps {
  beer: Beer
  index: number
  /** Active search term, highlighted in the name and category. */
  query?: string
}

/** Beer style card: glass in its color, a few traits and the dishes it goes with. */
export function StyleCard({ beer, index, query }: StyleCardProps) {
  const reduceMotion = useReducedMotion()
  const mid = srmMid(beer.vitalStats.srm)
  const color = srmToColor(mid)
  const abv = beer.vitalStats.abv
  const dishes = [...beer.suggestedDishes].sort((a, b) => b.affinity - a.affinity).slice(0, 3)

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
      transition={{
        duration: 0.45,
        ease: [0.25, 1, 0.5, 1],
        delay: reduceMotion ? 0 : Math.min(index, 8) * 0.04,
      }}
    >
      <Link
        to={`/estilo/${beer.id}`}
        className="glass-panel glow-hover group relative flex items-center gap-4 overflow-hidden rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none sm:p-5"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 opacity-60 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(100% 90% at 0% 60%, ${color}40, transparent 70%)`,
          }}
        />

        <BeerGlass
          srm={mid}
          type={beer.glass.type}
          bubbles={false}
          className="relative h-28 w-16 shrink-0 sm:h-32 sm:w-[4.5rem]"
        />

        <div className="relative min-w-0 flex-1">
          <p className="truncate text-xs font-bold tracking-widest text-sb-muted uppercase">
            <span className="text-sb-accent">{beer.id}</span> · {highlight(beer.category, query)}
          </p>
          <h2 className="mt-0.5 line-clamp-2 font-serif text-xl leading-tight font-semibold text-sb-title">
            {highlight(beer.name, query)}
          </h2>
          <p className="mt-1 truncate text-sm text-sb-muted">
            {beer.sensoryProfile.descriptors.slice(0, 3).join(' · ')}
            {abv && <span className="tabular-nums"> · {formatRange(abv)} % alc.</span>}
          </p>

          <p className="mt-3 text-xs font-bold tracking-widest text-sb-accent uppercase">Va con</p>
          <ul className="mt-1.5 flex flex-col gap-1.5">
            {dishes.map((dish) => (
              <li key={dish.name} className="flex items-center gap-2 text-sm text-sb-body">
                <DishIllustration
                  name={dish.name}
                  category={dish.category}
                  className="h-6 w-6 shrink-0 rounded-md border border-sb-border-strong"
                />
                <span className="min-w-0 truncate font-medium text-sb-text">{dish.name}</span>
              </li>
            ))}
          </ul>
        </div>
      </Link>
    </motion.div>
  )
}
