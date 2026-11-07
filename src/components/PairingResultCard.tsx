import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ChevronRight, Sparkles } from 'lucide-react'
import type { Beer, SuggestedDish } from '../types/beer'
import { DISH_CATEGORIES } from '../lib/pairing'
import { BeerGlass } from './BeerGlass'
import { srmMid, srmToColor } from '../lib/srm'

interface PairingResultCardProps {
  beer: Beer
  dish: SuggestedDish
  index: number
}

/** Food → beer recommendation card (mobile-first, no BJCP jargon). */
export function PairingResultCard({ beer, dish, index }: PairingResultCardProps) {
  const reduceMotion = useReducedMotion()
  const category = DISH_CATEGORIES[dish.category]
  const mid = srmMid(beer.vitalStats.srm)
  const color = srmToColor(mid)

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
        className="glass-panel glow-hover group relative flex min-h-[5.5rem] items-center gap-3.5 overflow-hidden rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none sm:gap-4 sm:p-5"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(120% 100% at 0% 0%, ${color}18, transparent 55%)`,
          }}
        />

        <span
          className="relative grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-4xl shadow-inner sm:h-20 sm:w-20 sm:text-5xl"
          style={{ background: category.gradient }}
          aria-hidden
        >
          {dish.emoji}
        </span>

        <div className="relative min-w-0 flex-1">
          <p className="text-xs font-bold tracking-widest text-sb-accent uppercase">
            {category.label}
          </p>
          <h2 className="mt-1 line-clamp-2 text-lg font-bold leading-snug text-sb-title transition-colors group-hover:text-sb-accent">
            {dish.name}
          </h2>
          <p className="mt-1.5 text-base text-sb-body">
            Prueba una{' '}
            <span className="font-semibold text-sb-text">{beer.name}</span>
          </p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-2.5 py-1 text-sm font-semibold text-sb-accent">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            {dish.principle}
          </span>
          <div
            className="mt-2.5 flex items-end gap-1"
            role="img"
            aria-label={`Afinidad ${dish.affinity} de 5`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <span
                key={i}
                className={`w-1.5 shrink-0 rounded-full ${
                  i < dish.affinity ? 'bg-amber-400' : 'bg-sb-fill-strong'
                }`}
                style={{ height: 8 + i * 2 }}
              />
            ))}
          </div>
        </div>

        <ChevronRight
          className="relative h-5 w-5 shrink-0 text-sb-muted transition-all duration-300 group-hover:translate-x-1 group-hover:text-sb-accent"
          aria-hidden
        />
      </Link>
    </motion.div>
  )
}

interface DrinkResultCardProps {
  beer: Beer
  index: number
  query?: string
}

/** Drink → food card: style plus a preview of suggested dishes. */
export function DrinkResultCard({ beer, index }: DrinkResultCardProps) {
  const reduceMotion = useReducedMotion()
  const mid = srmMid(beer.vitalStats.srm)
  const color = srmToColor(mid)
  const preview = beer.suggestedDishes.slice(0, 4)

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
        className="glass-panel glow-hover group relative flex flex-col gap-3 overflow-hidden rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none sm:flex-row sm:items-center sm:gap-4 sm:p-5"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(120% 100% at 100% 0%, ${color}14, transparent 55%)`,
          }}
        />

        <div className="relative flex min-w-0 flex-1 items-center gap-3.5">
          <BeerGlass
            srm={mid}
            type={beer.glass.type}
            bubbles={false}
            className="relative h-24 w-14 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-serif text-xl font-medium tracking-normal text-sb-title transition-colors group-hover:text-sb-accent">
              {beer.name}
            </h2>
            <p className="mt-1 text-sm text-sb-muted">{beer.category}</p>
            <p className="mt-3 text-xs font-bold tracking-widest text-sb-accent uppercase">
              Combina bien con
            </p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {preview.map((dish) => (
                <li
                  key={dish.name}
                  className="flex items-center gap-2 text-base text-sb-body"
                >
                  <span aria-hidden className="text-lg leading-none">
                    {dish.emoji}
                  </span>
                  <span className="min-w-0 truncate font-medium text-sb-text">
                    {dish.name}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <ChevronRight
            className="relative hidden h-5 w-5 shrink-0 text-sb-muted transition-all duration-300 group-hover:translate-x-1 group-hover:text-sb-accent sm:block"
            aria-hidden
          />
        </div>
      </Link>
    </motion.div>
  )
}
