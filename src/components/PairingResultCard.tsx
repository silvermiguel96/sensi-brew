import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import type { Beer, SuggestedDish } from '../types/beer'
import { ArrowRight, Star } from 'lucide-react'
import { isFavoriteDish } from '../data/beers'
import { DISH_TYPES, dishType, GENERIC_PRINCIPLE, STAR_PRINCIPLE } from '../lib/pairing'
import { BeerGlass } from './BeerGlass'
import { DishIllustration } from './DishIllustration'
import { srmMid, srmToColor } from '../lib/srm'

interface PairingResultCardProps {
  beer: Beer
  dish: SuggestedDish
  index: number
}

/** Food → beer recommendation card (mobile-first, no BJCP jargon). */
export function PairingResultCard({ beer, dish, index }: PairingResultCardProps) {
  const reduceMotion = useReducedMotion()
  const type = DISH_TYPES[dishType(dish)]
  const favorite = isFavoriteDish(beer, dish.name)
  const showPrinciple = dish.principle !== STAR_PRINCIPLE && dish.principle !== GENERIC_PRINCIPLE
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
        className="glass-panel glow-hover group relative flex items-center gap-3.5 overflow-hidden rounded-2xl p-4 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none sm:gap-4 sm:p-5"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-1/2 opacity-60 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background: `radial-gradient(100% 90% at 100% 60%, ${color}40, transparent 70%)`,
          }}
        />

        <DishIllustration
          name={dish.name}
          category={dish.category}
          className="relative h-16 w-16 shrink-0 rounded-xl border border-sb-border-strong sm:h-20 sm:w-20"
        />

        <div className="relative min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-bold tracking-widest text-sb-accent uppercase">
            {type.label}
            {dish.local && (
              <span className="rounded-sm border border-sb-ink bg-sb-brand px-1.5 py-0.5 text-sb-on-brand">
                Paisa
              </span>
            )}
            {favorite && (
              <span className="inline-flex items-center gap-1 rounded-sm border border-sb-ink bg-sb-brand px-1.5 py-0.5 tracking-wide text-sb-on-brand normal-case">
                <Star className="h-3 w-3 fill-current" aria-hidden />
                La favorita
              </span>
            )}
          </p>
          <h2 className="mt-0.5 line-clamp-2 font-serif text-xl leading-tight font-semibold text-sb-title">
            {dish.name}
          </h2>
          <p className="mt-1.5 text-base text-sb-body">
            Pídete una{' '}
            <span className="font-semibold text-sb-text">{beer.name}</span>
          </p>
          {showPrinciple && (
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-sb-accent">
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {dish.principle}
            </p>
          )}
        </div>

        <BeerGlass
          srm={mid}
          type={beer.glass.type}
          bubbles={false}
          className="relative h-28 w-16 shrink-0 sm:h-32 sm:w-[4.5rem]"
        />
      </Link>
    </motion.div>
  )
}
