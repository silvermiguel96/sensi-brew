import { dishType, STAR_PRINCIPLE } from '../lib/pairing'
import type { Beer, DishFilter, Guide, SuggestedDish } from '../types/beer'
import rawBeers2015 from './beers-2015.json'
import rawBeers2021 from './beers-2021.json'

/**
 * Static BJCP 2021 and 2015 catalogs.
 * Both JSON files ship inside the bundle, so the app works 100% offline
 * with no database or network requests.
 *
 * Note: TS infers `ibu: number[]` from the JSON, hence the cast to `Beer[]`.
 */
export const catalogs: Record<Guide, Beer[]> = {
  '2021': rawBeers2021 as unknown as Beer[],
  '2015': rawBeers2015 as unknown as Beer[],
}

/** Unique categories of a guide, sorted alphabetically. */
export function getCategories(guide: Guide): string[] {
  return [...new Set(catalogs[guide].map((b) => b.category))].sort()
}

/** Finds a style by id within a guide. */
export function getBeerById(guide: Guide, id: string): Beer | undefined {
  const needle = id.trim().toLowerCase()
  return catalogs[guide].find((b) => b.id.toLowerCase() === needle)
}

/** Score how well a beer matches a lowercased query (higher = better). */
function beerMatchScore(beer: Beer, q: string): number {
  if (beer.id.toLowerCase().includes(q)) return 400
  if (beer.name.toLowerCase().includes(q)) return 350
  if (beer.category.toLowerCase().includes(q)) return 200
  if (beer.sensoryProfile.descriptors.some((d) => d.toLowerCase().includes(q))) return 120
  if (beer.pairings.some((p) => p.dish.toLowerCase().includes(q))) return 80
  if (beer.suggestedDishes.some((d) => d.name.toLowerCase().includes(q))) return 80
  if (beer.glass.type.toLowerCase().includes(q)) return 40
  return 0
}

/**
 * Filters a guide's styles by free text and an optional category.
 * With a query, results are sorted by match relevance (name/id first).
 */
export function searchBeers(guide: Guide, query: string, category?: string | null): Beer[] {
  const q = query.trim().toLowerCase()
  const filtered = catalogs[guide].filter((beer) => {
    if (category && beer.category !== category) return false
    if (!q) return true
    return beerMatchScore(beer, q) > 0
  })
  if (!q) return filtered
  return [...filtered].sort(
    (a, b) => beerMatchScore(b, q) - beerMatchScore(a, q) || a.name.localeCompare(b.name, 'es'),
  )
}

/** A beer recommended from a food query, with the best-matching dish. */
export interface FoodMatch {
  beer: Beer
  dish: SuggestedDish
  /** Ranking score (higher = better match). */
  score: number
}

/** Whether a dish passes the type / local filter. */
function matchesFilter(dish: SuggestedDish, filter: DishFilter): boolean {
  return filter === 'local' ? dish.local === true : dishType(dish) === filter
}

/** Whether the dish is the beer's star pairing ("La favorita"). */
export function isFavoriteDish(beer: Beer, dishName: string): boolean {
  const name = dishName.toLowerCase()
  return beer.pairings.some((p) => p.dish.toLowerCase() === name)
}

/** Builds a SuggestedDish-shaped match from a star pairing when needed. */
function dishFromPairing(
  beer: Beer,
  dishName: string,
  affinity: number,
  principle: string,
): SuggestedDish {
  const existing = beer.suggestedDishes.find(
    (d) => d.name.toLowerCase() === dishName.toLowerCase(),
  )
  return {
    name: dishName,
    category: existing?.category ?? beer.suggestedDishes[0]?.category ?? 'meat',
    affinity,
    principle: existing?.principle ?? principle,
  }
}

/**
 * Food → beer: styles ranked by the best-matching dish
 * (suggested dishes, star pairing name, and key ingredients).
 */
export function searchByFood(
  guide: Guide,
  query: string,
  dishFilter?: DishFilter | null,
): FoodMatch[] {
  const q = query.trim().toLowerCase()
  const matches: FoodMatch[] = []

  for (const beer of catalogs[guide]) {
    let best: FoodMatch | null = null

    for (const dish of beer.suggestedDishes) {
      if (dishFilter && !matchesFilter(dish, dishFilter)) continue

      // Local dishes win ties so they are not buried by equal international ones.
      const bonus = dish.local ? 0.5 : 0
      let score = 0
      if (!q) {
        score = dish.affinity + bonus
      } else {
        const name = dish.name.toLowerCase()
        const principle = dish.principle.toLowerCase()
        if (name.includes(q)) score = 200 + dish.affinity + bonus
        else if (principle.includes(q)) score = 80 + dish.affinity + bonus
        else continue
      }

      if (!best || score > best.score) {
        best = { beer, dish, score }
      }
    }

    // Browsing (no query) lists suggested dishes, which carry a real "why";
    // star pairings only compete when the query names them.
    for (const pairing of q ? beer.pairings : []) {
      const dishName = pairing.dish.toLowerCase()
      const ingredientsHit = pairing.keyIngredients.some((ing) =>
        ing.toLowerCase().includes(q),
      )
      const nameHit = dishName.includes(q)

      if (!nameHit && !ingredientsHit) continue

      // Prefer an existing suggested dish with the same name for its category.
      const linked = beer.suggestedDishes.find(
        (d) => d.name.toLowerCase() === dishName,
      )
      if (dishFilter && (!linked || !matchesFilter(linked, dishFilter))) continue

      const affinity = linked?.affinity ?? 5
      const score = (nameHit ? 220 : 120) + affinity

      const dish = linked ?? dishFromPairing(beer, pairing.dish, affinity, STAR_PRINCIPLE)
      if (!best || score > best.score) {
        best = { beer, dish, score }
      }
    }

    if (best) matches.push(best)
  }

  return matches.sort((a, b) => b.score - a.score || a.beer.name.localeCompare(b.beer.name, 'es'))
}
