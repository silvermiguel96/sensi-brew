import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { EmptyState } from '../components/EmptyState'
import { FilterChip } from '../components/FilterChip'
import { SearchInput } from '../components/SearchInput'
import { StyleCard } from '../components/StyleCard'
import { catalogs } from '../data/beers'
import { SORT_ORDERS, useBeers } from '../hooks/useBeers'
import { usePageMeta } from '../hooks/usePageMeta'
import type { Guide } from '../types/beer'

/** Cards per batch: all 127 at once cost ~8k DOM nodes on a phone. */
const STYLES_BATCH = 24

/** Full list of beer styles of the selected edition, with categories and sort. */
export function Styles({ guide }: { guide: Guide }) {
  const reduceMotion = useReducedMotion()
  const {
    query,
    setQuery,
    category,
    setCategory,
    toggleCategory,
    sortOrder,
    setSortOrder,
    results,
    categories,
    clearFilters,
    hasFilters,
  } = useBeers(guide)
  const trimmedQuery = query.trim()
  const [visible, setVisible] = useState(STYLES_BATCH)

  usePageMeta(
    'Estilos de cerveza: sabores, color y con qué comida van — SensiBrew',
    'Los estilos de cerveza con su color, sabores, IBU, SRM y ABV, y los platos con los que van mejor. Guías BJCP 2015 y 2021.',
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-20 sm:px-6">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
      >
        <h1 className="font-serif text-4xl font-bold tracking-tight text-sb-title sm:text-5xl">
          Estilos de cerveza
        </h1>
        <p className="text-balance mt-3 max-w-xl text-lg leading-relaxed text-sb-body">
          Cada estilo con su color, sus sabores y los platos con los que va.
        </p>
      </motion.header>

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05, ease: [0.25, 1, 0.5, 1] }}
        className="mt-6"
      >
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Buscar estilo, categoría, sabor o plato…"
          label="Buscar estilo de cerveza"
        />

        {!trimmedQuery && (
          <div
            role="group"
            aria-label="Filtrar por categoría"
            className="scroll-row -mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pt-1 pb-2 max-sm:mask-[linear-gradient(to_right,black_88%,transparent)] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
          >
            <FilterChip label="Todas" active={!category} onClick={() => setCategory(null)} />
            {categories.map((cat) => (
              <FilterChip
                key={cat}
                label={cat}
                active={category === cat}
                onClick={() => toggleCategory(cat)}
              />
            ))}
          </div>
        )}
      </motion.div>

      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <p role="status" aria-live="polite" className="text-sm font-medium tracking-wide text-sb-muted">
          {results.length} {results.length === 1 ? 'estilo' : 'estilos'}
          {trimmedQuery
            ? ` · «${trimmedQuery}»`
            : category
              ? ` · ${category}`
              : ` · Edición ${guide} (${catalogs[guide].length})`}
        </p>

        <label className="flex min-h-11 items-center gap-2 text-sm font-medium text-sb-muted">
          Ordenar
          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as typeof sortOrder)}
            className="min-h-11 cursor-pointer rounded-full border border-sb-border bg-sb-fill px-4 py-2 text-sm font-semibold text-sb-body transition-colors hover:border-sb-border-strong hover:bg-sb-fill-strong focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
          >
            {SORT_ORDERS.map((o) => (
              <option key={o.value} value={o.value} className="bg-sb-bg text-sb-text">
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {results.length === 0 && (
        <EmptyState
          message="Prueba con otro término, por ejemplo “citr”, “tostado” o “ceviche”."
          criteria={trimmedQuery ? `«${trimmedQuery}»` : category}
          hasFilters={hasFilters}
          onClear={clearFilters}
        />
      )}

      {results.length > 0 && (
        <motion.div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {results.slice(0, visible).map((beer, i) => (
              <StyleCard key={beer.id} beer={beer} index={i % STYLES_BATCH} query={query} />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {results.length > visible && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setVisible((v) => v + STYLES_BATCH)}
            className="btn-accent min-h-11 px-5 text-base"
          >
            Ver más estilos ({results.length - visible})
          </button>
        </div>
      )}
    </div>
  )
}
