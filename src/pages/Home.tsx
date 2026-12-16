import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, MapPin, type LucideIcon } from 'lucide-react'
import { DailyPairing } from '../components/DailyPairing'
import { EmptyState } from '../components/EmptyState'
import { FilterChip } from '../components/FilterChip'
import { InstallBanner } from '../components/InstallBanner'
import { PairingResultCard } from '../components/PairingResultCard'
import { SearchInput } from '../components/SearchInput'
import { StyleCard } from '../components/StyleCard'
import { usePairingSearch } from '../hooks/usePairingSearch'
import { DISH_TYPES } from '../lib/pairing'
import type { DishFilter, DishType, Guide } from '../types/beer'

const DISH_TYPE_KEYS = Object.keys(DISH_TYPES) as DishType[]

/** Food chips: local (Medellín) dishes first, then the dish types. */
const FOOD_FILTERS: Array<{ key: DishFilter; label: string; icon: LucideIcon }> = [
  { key: 'local', label: 'Paisa', icon: MapPin },
  ...DISH_TYPE_KEYS.map((key) => ({
    key,
    label: DISH_TYPES[key].label,
    icon: DISH_TYPES[key].icon,
  })),
]

/** Cards shown per block before "Ver los N" (searching / browsing). */
const PREVIEW_COUNT = 6
/** Browsing shows a first batch only: 127 cards at once cost ~5k DOM nodes. */
const BROWSE_COUNT = 12

/** Single search for dishes and beer styles; browsing shows dish pairings. */
export function Home({ guide }: { guide: Guide }) {
  const reduceMotion = useReducedMotion()
  const {
    query,
    setQuery,
    dishFilter,
    setDishFilter,
    toggleDishFilter,
    foodResults,
    styleResults,
    clearFilters,
    hasFilters,
  } = usePairingSearch(guide)

  const q = query.trim().toLowerCase()
  const filterLabel = dishFilter
    ? dishFilter === 'local'
      ? 'Paisa'
      : DISH_TYPES[dishFilter].label
    : null

  // A query that names a style ("stout", "21A") shows styles first.
  const topStyle = styleResults[0]
  const stylesFirst =
    !!topStyle && (topStyle.name.toLowerCase().includes(q) || topStyle.id.toLowerCase().includes(q))

  const foodBlock = foodResults.length > 0 && (
    <ResultBlock key={`food-${q}`} title="Platos" total={foodResults.length} limit={q ? PREVIEW_COUNT : BROWSE_COUNT}>
      {(limit) =>
        foodResults.slice(0, limit).map((match, i) => (
          <PairingResultCard
            key={`${match.beer.id}-${match.dish.name}`}
            beer={match.beer}
            dish={match.dish}
            index={i}
          />
        ))
      }
    </ResultBlock>
  )

  const styleBlock = styleResults.length > 0 && (
    <ResultBlock key={`styles-${q}`} title="Estilos" total={styleResults.length} limit={PREVIEW_COUNT}>
      {(limit) =>
        styleResults
          .slice(0, limit)
          .map((beer, i) => <StyleCard key={beer.id} beer={beer} index={i} query={query} />)
      }
    </ResultBlock>
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-20 sm:px-6">
      <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr] lg:gap-10">
        {/* No entrance animation: the same hero is prerendered in index.html
            (vite-seo.ts), so it must already be visible when React mounts. */}
        <div className="lg:pt-6">
          <p className="text-sm font-bold tracking-widest text-sb-accent uppercase">
            Maridajes de cerveza · Medellín
          </p>
          <h1 className="text-balance mt-2 font-serif text-5xl leading-[1.02] font-bold tracking-tight text-sb-title sm:text-6xl xl:text-7xl">
            ¿Qué hay en la mesa?
          </h1>
          <p className="text-balance mt-4 max-w-lg text-lg leading-relaxed text-sb-body">
            Busca un plato o una cerveza y te decimos con qué va. Sin pose de sommelier.
          </p>
          <div className="mt-6">
            <SearchInput
              value={query}
              onChange={setQuery}
              placeholder="Ej. bandeja paisa, ceviche, IPA, stout…"
              label="Buscar un plato o una cerveza"
            />
          </div>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.25, 1, 0.5, 1] }}
          className={q ? 'max-lg:hidden' : ''}
        >
          <DailyPairing key={guide} guide={guide} />
        </motion.div>
      </div>

      {!q && (
        <div
          role="group"
          aria-label="Filtrar por tipo de comida"
          className="scroll-row -mx-4 mt-8 flex snap-x gap-2 overflow-x-auto px-4 pt-1 pb-2 max-sm:mask-[linear-gradient(to_right,black_88%,transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          <FilterChip label="Todas" active={!dishFilter} onClick={() => setDishFilter(null)} />
          {FOOD_FILTERS.map((f) => (
            <FilterChip
              key={f.key}
              label={f.label}
              icon={f.icon}
              active={dishFilter === f.key}
              onClick={() => toggleDishFilter(f.key)}
            />
          ))}
        </div>
      )}

      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm font-medium tracking-wide text-sb-muted">
          {q
            ? `${foodResults.length} ${foodResults.length === 1 ? 'plato' : 'platos'} · ${styleResults.length} ${styleResults.length === 1 ? 'estilo' : 'estilos'} · «${query.trim()}»`
            : `${foodResults.length} ${foodResults.length === 1 ? 'pareja' : 'parejas'}${filterLabel ? ` · ${filterLabel}` : ''}`}
        </p>
        <AllStylesLink />
      </div>

      {foodBlock || styleBlock ? (
        <div className="space-y-10">
          {stylesFirst ? (
            <>
              {styleBlock}
              {foodBlock}
            </>
          ) : (
            <>
              {foodBlock}
              {styleBlock}
            </>
          )}
        </div>
      ) : (
        <EmptyState
          message="Ni la barra mejor surtida tiene eso. Prueba con “hamburguesa”, “ceviche” o “stout”."
          criteria={q ? `«${query.trim()}»` : filterLabel}
          hasFilters={hasFilters}
          onClear={clearFilters}
        />
      )}

      <InstallBanner />

      {!q && (
        <div className="mt-10 text-center">
          <Link to="/estilos" className="btn-accent min-h-11 px-5 py-2.5 text-base">
            Ver todos los estilos
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      )}
    </div>
  )
}

function AllStylesLink() {
  return (
    <Link
      to="/estilos"
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-sb-accent hover:underline focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
    >
      Ver todos los estilos
      <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  )
}

/**
 * Titled results grid. Shows `limit` cards (0 = all) and a button to see the
 * rest; key it by the query so it collapses again on a new search.
 */
function ResultBlock({
  title,
  total,
  limit,
  children,
}: {
  title: string
  total: number
  limit: number
  children: (limit: number) => ReactNode
}) {
  const [expanded, setExpanded] = useState(false)
  const shown = expanded || !limit ? total : Math.min(limit, total)

  return (
    <section>
      <h2 className="mb-3 font-serif text-2xl font-semibold text-sb-title">
        {title} <span className="text-base font-normal text-sb-muted tabular-nums">({total})</span>
      </h2>
      <motion.div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
        <AnimatePresence mode="popLayout">{children(shown)}</AnimatePresence>
      </motion.div>
      {shown < total && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="mt-4 inline-flex min-h-11 items-center rounded-full border border-sb-border-strong px-5 text-sm font-semibold text-sb-text transition-colors hover:bg-sb-fill focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
        >
          Ver los {total}
        </button>
      )}
    </section>
  )
}
