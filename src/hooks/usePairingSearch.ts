import { useDeferredValue, useMemo, useState } from 'react'
import { searchBeers, searchByFood } from '../data/beers'
import type { DishFilter, Guide } from '../types/beer'

/** Home search state: one query that finds both dishes and beer styles. */
export function usePairingSearch(guide: Guide) {
  const [query, setQueryState] = useState('')
  const [dishFilter, setDishFilter] = useState<DishFilter | null>(null)
  const [prevGuide, setPrevGuide] = useState(guide)

  if (prevGuide !== guide) {
    setPrevGuide(guide)
    setDishFilter(null)
  }

  /** Typing/pasting clears the dish chip so search is not AND-blocked. */
  const setQuery = (value: string) => {
    setQueryState(value)
    if (value.trim()) setDishFilter(null)
  }

  const deferredQuery = useDeferredValue(query)

  const foodResults = useMemo(
    () => searchByFood(guide, deferredQuery, dishFilter),
    [guide, deferredQuery, dishFilter],
  )

  /** Styles only show up while searching; browsing lists dishes. */
  const styleResults = useMemo(
    () => (deferredQuery.trim() ? searchBeers(guide, deferredQuery) : []),
    [guide, deferredQuery],
  )

  /** Activating a dish chip clears the search box. */
  const toggleDishFilter = (filter: DishFilter) => {
    setDishFilter((prev) => (prev === filter ? null : filter))
    setQueryState('')
  }

  const clearFilters = () => {
    setQueryState('')
    setDishFilter(null)
  }

  return {
    query,
    setQuery,
    dishFilter,
    setDishFilter,
    toggleDishFilter,
    foodResults,
    styleResults,
    clearFilters,
    hasFilters: query !== '' || dishFilter !== null,
  }
}
