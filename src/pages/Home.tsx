import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Beer, Search, UtensilsCrossed, WifiOff, X } from 'lucide-react'
import { BeerCard } from '../components/BeerCard'
import { DrinkResultCard, PairingResultCard } from '../components/PairingResultCard'
import { InstallBanner } from '../components/InstallBanner'
import { catalogs } from '../data/beers'
import { SORT_ORDERS, useBeers } from '../hooks/useBeers'
import { usePairingSearch } from '../hooks/usePairingSearch'
import { DISH_CATEGORIES } from '../lib/pairing'
import type { AppMode, DishCategory, Guide } from '../types/beer'

const DISH_CATEGORY_KEYS = Object.keys(DISH_CATEGORIES) as DishCategory[]

export function Home({
  guide,
  mode,
}: {
  guide: Guide
  mode: AppMode
}) {
  if (mode === 'casual') {
    return <CasualHome guide={guide} />
  }
  return <CatalogHome guide={guide} />
}

function CasualHome({ guide }: { guide: Guide }) {
  const reduceMotion = useReducedMotion()
  const {
    query,
    setQuery,
    direction,
    setDirection,
    dishCategory,
    setDishCategory,
    toggleDishCategory,
    foodResults,
    drinkResults,
    clearFilters,
    hasFilters,
  } = usePairingSearch(guide)
  const inputRef = useRef<HTMLInputElement>(null)
  const directionTabRefs = useRef<Array<HTMLButtonElement | null>>([])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (e.key === '/' && !typing) {
        e.preventDefault()
        inputRef.current?.focus()
      } else if (e.key === 'Escape' && target === inputRef.current) {
        setQuery('')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setQuery])

  const directions = [
    { value: 'food' as const, label: '¿Qué comes?', icon: UtensilsCrossed },
    { value: 'drink' as const, label: '¿Qué bebes?', icon: Beer },
  ]
  const directionIndex = directions.findIndex((d) => d.value === direction)

  const handleDirectionKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' ? 1 : -1
    const next = (directionIndex + dir + directions.length) % directions.length
    setDirection(directions[next].value)
    directionTabRefs.current[next]?.focus()
  }

  const resultCount =
    direction === 'food' ? foodResults.length : drinkResults.length
  const trimmedQuery = query.trim()
  const dishLabel =
    direction === 'food' && dishCategory
      ? DISH_CATEGORIES[dishCategory].label
      : null

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-20 sm:px-6">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
        className="text-center"
      >
        <h1 className="text-gradient-gold font-serif text-5xl font-bold tracking-tight sm:text-6xl">
          SensiBrew
        </h1>
        <p className="text-balance mx-auto mt-4 max-w-xl text-base leading-relaxed text-sb-body">
          Dime qué comes o qué estás bebiendo y te recomendamos el maridaje.
        </p>
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-sb-border bg-sb-fill px-3 py-1.5 text-sm font-medium text-sb-muted">
          <WifiOff className="h-3.5 w-3.5" aria-hidden />
          Funciona sin internet
        </p>
      </motion.header>

      <InstallBanner />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05, ease: [0.25, 1, 0.5, 1] }}
        className="mt-8"
      >
        <div
          role="tablist"
          aria-label="Dirección del maridaje"
          onKeyDown={handleDirectionKeyDown}
          className="flex min-h-12 w-full items-stretch gap-1 rounded-2xl border border-sb-border bg-sb-fill-strong p-1.5"
        >
          {directions.map((opt, i) => {
            const active = direction === opt.value
            const Icon = opt.icon
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  directionTabRefs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`direction-tab-${opt.value}`}
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => setDirection(opt.value)}
                className={`flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-base font-bold transition-colors focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none ${
                  active
                    ? 'bg-amber-500 text-zinc-950 shadow-[0_0_28px_rgba(251,191,36,0.2)]'
                    : 'text-sb-muted hover:bg-sb-fill hover:text-sb-text'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden />
                <span className="truncate">{opt.label}</span>
              </button>
            )
          })}
        </div>

        <div className="relative mt-4">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-sb-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              direction === 'food'
                ? 'Ej. ceviche, hamburguesa, chocolate…'
                : 'Ej. IPA, stout, lager…'
            }
            aria-label={
              direction === 'food'
                ? 'Buscar por comida'
                : 'Buscar por tipo de cerveza'
            }
            aria-keyshortcuts="/ Escape"
            className="glass-panel w-full rounded-2xl py-3 pr-11 pl-11 text-base text-sb-text transition-shadow duration-200 placeholder:text-sb-muted focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-sb-muted transition-colors hover:bg-sb-fill hover:text-sb-text focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {direction === 'food' && !trimmedQuery && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <FoodCategoryChips
              dishCategory={dishCategory}
              onSelectAll={() => setDishCategory(null)}
              onToggle={toggleDishCategory}
            />
          </div>
        )}
      </motion.div>

      <div className="mt-8 mb-4 flex flex-wrap items-baseline gap-2">
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-medium tracking-wide text-sb-muted"
        >
          {resultCount}{' '}
          {direction === 'food'
            ? resultCount === 1
              ? 'recomendación'
              : 'recomendaciones'
            : resultCount === 1
              ? 'estilo'
              : 'estilos'}
          {trimmedQuery ? (
            <span className="text-zinc-600"> · «{trimmedQuery}»</span>
          ) : dishLabel ? (
            <span className="text-zinc-600"> · {dishLabel}</span>
          ) : null}
        </p>
      </div>

      {resultCount > 0 ? (
        <motion.div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <AnimatePresence mode="popLayout">
            {direction === 'food'
              ? foodResults.map((match, i) => (
                  <PairingResultCard
                    key={`${match.beer.id}-${match.dish.name}`}
                    beer={match.beer}
                    dish={match.dish}
                    index={i}
                  />
                ))
              : drinkResults.map((beer, i) => (
                  <DrinkResultCard key={beer.id} beer={beer} index={i} query={query} />
                ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <EmptyState
          message={
            direction === 'food'
              ? 'Prueba con “hamburguesa”, “ceviche” o “chocolate”.'
              : 'Prueba con “IPA”, “stout” o “lager”.'
          }
          criteria={
            trimmedQuery
              ? `«${trimmedQuery}»`
              : dishLabel
                ? dishLabel
                : null
          }
          hasFilters={hasFilters}
          onClear={clearFilters}
        />
      )}
    </div>
  )
}

function FoodCategoryChips({
  dishCategory,
  onSelectAll,
  onToggle,
}: {
  dishCategory: DishCategory | null
  onSelectAll: () => void
  onToggle: (cat: DishCategory) => void
}) {
  return (
    <>
      <CategoryChip
        label="Todas"
        active={!dishCategory}
        onClick={onSelectAll}
        className={dishCategory ? 'max-sm:hidden' : undefined}
      />
      {DISH_CATEGORY_KEYS.map((key) => {
        const config = DISH_CATEGORIES[key]
        const Icon = config.icon
        const selected = dishCategory === key
        const hideOnMobile = dishCategory !== null && !selected
        return (
          <button
            key={key}
            type="button"
            aria-pressed={selected}
            onClick={() => onToggle(key)}
            className={`inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none ${
              selected
                ? 'bg-amber-500 text-zinc-950 shadow-[0_0_40px_rgba(251,191,36,0.15)]'
                : 'text-sb-muted ring-1 ring-sb-border hover:bg-sb-fill hover:text-sb-text'
            } ${hideOnMobile ? 'max-sm:hidden' : ''}`}
          >
            <Icon className="h-4 w-4" aria-hidden />
            {config.label}
          </button>
        )
      })}
    </>
  )
}

function CatalogHome({ guide }: { guide: Guide }) {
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
  const inputRef = useRef<HTMLInputElement>(null)
  const trimmedQuery = query.trim()

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const typing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable

      if (e.key === '/' && !typing) {
        e.preventDefault()
        inputRef.current?.focus()
      } else if (e.key === 'Escape' && target === inputRef.current) {
        setQuery('')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [setQuery])

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-5 pb-20 sm:px-6">
      <motion.header
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
        className="text-center"
      >
        <h1 className="font-serif text-3xl font-medium tracking-tight text-sb-title sm:text-4xl">
          Guía BJCP {guide}
        </h1>
        <p className="text-balance mx-auto mt-2 max-w-md text-base leading-relaxed text-sb-body">
          Explora estilos, perfiles sensoriales y maridajes del catálogo.
        </p>
      </motion.header>

      <InstallBanner />

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.05, ease: [0.25, 1, 0.5, 1] }}
        className="mt-6"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-sb-muted" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar estilo, categoría, descriptor o plato…"
            aria-label="Buscar estilo de cerveza"
            aria-keyshortcuts="/ Escape"
            className="glass-panel w-full rounded-2xl py-3 pr-11 pl-11 text-base text-sb-text transition-shadow duration-200 placeholder:text-sb-muted focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpiar búsqueda"
              className="absolute top-1/2 right-3 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-sb-muted transition-colors hover:bg-sb-fill hover:text-sb-text focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {!trimmedQuery && (
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <CategoryChip
              label="Todas"
              active={!category}
              onClick={() => setCategory(null)}
              className={category ? 'max-sm:hidden' : undefined}
            />
            {categories.map((cat) => (
              <CategoryChip
                key={cat}
                label={cat}
                active={category === cat}
                onClick={() => toggleCategory(cat)}
                className={
                  category && category !== cat ? 'max-sm:hidden' : undefined
                }
              />
            ))}
          </div>
        )}
      </motion.div>

      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3">
        <p
          role="status"
          aria-live="polite"
          className="text-sm font-medium tracking-wide text-sb-muted"
        >
          {results.length} {results.length === 1 ? 'estilo' : 'estilos'}
          {trimmedQuery ? (
            <span className="text-zinc-600"> · «{trimmedQuery}»</span>
          ) : category ? (
            <span className="text-zinc-600"> · {category}</span>
          ) : (
            <span className="text-zinc-600">
              {' '}
              · BJCP {guide} ({catalogs[guide].length})
            </span>
          )}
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

      {results.length > 0 ? (
        <motion.div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {results.map((beer, i) => (
              <BeerCard key={beer.id} beer={beer} index={i} query={query} />
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <EmptyState
          message='Prueba con otro término, por ejemplo “citr”, “tostado” o “ceviche”.'
          criteria={trimmedQuery ? `«${trimmedQuery}»` : category}
          hasFilters={hasFilters}
          onClear={clearFilters}
        />
      )}
    </div>
  )
}

function EmptyState({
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

function CategoryChip({
  label,
  active,
  onClick,
  className,
}: {
  label: string
  active: boolean
  onClick: () => void
  className?: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-all duration-200 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none ${
        active
          ? 'bg-amber-500 text-zinc-950 shadow-[0_0_40px_rgba(251,191,36,0.15)]'
          : 'text-sb-muted ring-1 ring-sb-border hover:bg-sb-fill hover:text-sb-text'
      }${className ? ` ${className}` : ''}`}
    >
      {label}
    </button>
  )
}
