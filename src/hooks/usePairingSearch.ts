import { useDeferredValue, useMemo, useState } from 'react'
import { searchByDrink, searchByFood } from '../data/beers'
import type { DishCategory, Guide } from '../types/beer'

/** Direction of the casual pairing search. */
export type PairingDirection = 'food' | 'drink'

/** Casual food↔beer search state for a BJCP guide. */
export function usePairingSearch(guide: Guide) {
  const [query, setQueryState] = useState('')
  const [direction, setDirection] = useState<PairingDirection>('food')
  const [dishCategory, setDishCategory] = useState<DishCategory | null>(null)
  const [prevGuide, setPrevGuide] = useState(guide)

  if (prevGuide !== guide) {
    setPrevGuide(guide)
    setDishCategory(null)
  }

  /** Typing/pasting clears the dish chip so search is not AND-blocked. */
  const setQuery = (value: string) => {
    setQueryState(value)
    if (value.trim()) setDishCategory(null)
  }

  const deferredQuery = useDeferredValue(query)

  const foodResults = useMemo(
    () => searchByFood(guide, deferredQuery, dishCategory),
    [guide, deferredQuery, dishCategory],
  )

  const drinkResults = useMemo(
    () => searchByDrink(guide, deferredQuery),
    [guide, deferredQuery],
  )

  /** Activating a dish category clears the search box. */
  const toggleDishCategory = (cat: DishCategory) => {
    setDishCategory((prev) => (prev === cat ? null : cat))
    setQueryState('')
  }

  const clearFilters = () => {
    setQueryState('')
    setDishCategory(null)
  }

  const hasFilters =
    query !== '' || (direction === 'food' && dishCategory !== null)

  return {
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
  }
}
