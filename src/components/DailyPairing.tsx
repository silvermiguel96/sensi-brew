import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { catalogs, isFavoriteDish } from '../data/beers'
import { DISH_CATEGORIES, DISH_TYPES, dishType, GENERIC_PRINCIPLE, STAR_PRINCIPLE } from '../lib/pairing'
import { srmMid, srmToColor } from '../lib/srm'
import type { Guide } from '../types/beer'
import { BeerGlass } from './BeerGlass'
import { DishIllustration } from './DishIllustration'

/** Step between picks, prime so "Otra" jumps across styles instead of neighbours. */
const STRIDE = 37

/**
 * "Hoy va": one featured pair (paisa dishes and each style's favourite),
 * stable for the whole day; "Otra" shows the next one. Key it by guide.
 */
export function DailyPairing({ guide }: { guide: Guide }) {
  const reduceMotion = useReducedMotion()
  const [offset, setOffset] = useState(0)
  // Day number read once per mount: the pick stays put while the page is open.
  const [day] = useState(() => Math.floor(Date.now() / 86_400_000))

  const picks = useMemo(
    () =>
      catalogs[guide].flatMap((beer) =>
        beer.suggestedDishes
          .filter((dish) => dish.local || isFavoriteDish(beer, dish.name))
          .map((dish) => ({ beer, dish })),
      ),
    [guide],
  )

  if (picks.length === 0) return null

  const { beer, dish } = picks[((day + offset) * STRIDE) % picks.length]
  const mid = srmMid(beer.vitalStats.srm)
  const color = srmToColor(mid)
  const type = DISH_TYPES[dishType(dish)]

  return (
    <section
      aria-label="Pareja del día"
      className="glass-panel relative overflow-hidden rounded-3xl"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${beer.id}-${dish.name}`}
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: -12 }}
          transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
        >
          {/* Dish + glass "photo" */}
          <div
            className="relative flex h-40 items-end justify-center gap-2 border-b-2 border-sb-ink px-6 pt-4 sm:h-48"
            style={{ background: DISH_CATEGORIES[dish.category].tint }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ background: `radial-gradient(60% 80% at 75% 70%, ${color}66, transparent 70%)` }}
            />
            <span className="absolute top-3 left-3 rounded-full border-2 border-sb-ink bg-sb-brand px-3 py-1 text-xs font-extrabold tracking-widest text-sb-on-brand uppercase">
              Hoy va
            </span>
            <DishIllustration
              name={dish.name}
              category={dish.category}
              className="relative h-32 w-32 rounded-full sm:h-40 sm:w-40"
            />
            <BeerGlass
              srm={mid}
              type={beer.glass.type}
              className="relative -ml-4 h-32 w-20 sm:h-40 sm:w-24"
            />
          </div>

          <div className="p-5">
            <p className="text-xs font-bold tracking-widest text-sb-accent uppercase">
              {type.label}
              {dish.local && ' · Paisa'}
            </p>
            <h2 className="mt-1 font-serif text-2xl leading-tight font-bold text-sb-title sm:text-3xl">
              {dish.name}
            </h2>
            <p className="mt-1 text-base text-sb-body">
              con una <span className="font-semibold text-sb-text">{beer.name}</span>
            </p>
            {dish.principle !== GENERIC_PRINCIPLE && dish.principle !== STAR_PRINCIPLE && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-sb-accent">
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {dish.principle}
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link to={`/estilo/${beer.id}`} className="btn-accent min-h-11 px-5 text-base">
                Ver la cerveza
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <button
                type="button"
                onClick={() => setOffset((o) => o + 1)}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 text-base font-semibold text-sb-text underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
              >
                <RefreshCw className="h-4 w-4" aria-hidden />
                Otra
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </section>
  )
}
