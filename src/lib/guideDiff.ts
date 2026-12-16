import type { Beer, Guide } from '../types/beer'
import { catalogs, getBeerById } from '../data/beers'
import { formatRange } from './range'

export interface DiffRow {
  label: string
  from: string
  to: string
}

export type EditionComparison =
  | { status: 'only-here'; guide: Guide }
  | { status: 'same' | 'changed'; rows: DiffRow[] }

/** Same style in the other edition: by id first, then by exact name. */
function findCounterpart(beer: Beer, otherGuide: Guide): Beer | undefined {
  return (
    getBeerById(otherGuide, beer.id) ??
    catalogs[otherGuide].find((b) => b.name.toLowerCase() === beer.name.toLowerCase())
  )
}

/** What changed for a style between the 2015 and 2021 editions (2015 → 2021). */
export function compareEditions(beer: Beer): EditionComparison {
  const guide = beer.guide as Guide
  const other = findCounterpart(beer, guide === '2021' ? '2015' : '2021')
  if (!other) return { status: 'only-here', guide }

  const [old, current] = guide === '2015' ? [beer, other] : [other, beer]
  const rows: DiffRow[] = []
  const add = (label: string, from: string, to: string) => {
    if (from !== to) rows.push({ label, from, to })
  }

  add('Nombre', old.name, current.name)
  add('Categoría', old.category, current.category)
  add('IBU', formatRange(old.vitalStats.ibu), formatRange(current.vitalStats.ibu))
  add('Color (SRM)', formatRange(old.vitalStats.srm), formatRange(current.vitalStats.srm))
  add('Alcohol (ABV %)', formatRange(old.vitalStats.abv), formatRange(current.vitalStats.abv))

  return { status: rows.length ? 'changed' : 'same', rows }
}
