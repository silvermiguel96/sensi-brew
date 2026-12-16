import { ArrowRight, GitCompareArrows } from 'lucide-react'
import type { Beer } from '../types/beer'
import { compareEditions } from '../lib/guideDiff'
import { SectionTitle } from './SectionTitle'

/** Judge helper: what changed for this style between the 2015 and 2021 editions. */
export function GuideDiff({ beer }: { beer: Beer }) {
  const result = compareEditions(beer)

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6">
      <SectionTitle
        icon={<GitCompareArrows className="h-4 w-4" />}
        title="2015 vs 2021"
        hint="cambios entre ediciones BJCP"
      />
      {result.status === 'only-here' ? (
        <p className="text-base text-sb-body">
          Este estilo solo existe en la edición {result.guide}.
        </p>
      ) : result.status === 'same' ? (
        <p className="text-base text-sb-body">Igual en ambas ediciones.</p>
      ) : (
        <ul className="divide-y divide-sb-border">
          {result.rows.map((row) => (
            <li
              key={row.label}
              className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2 text-base first:pt-0 last:pb-0"
            >
              <span className="w-36 shrink-0 text-sm font-medium text-sb-muted">{row.label}</span>
              <span className="text-sb-body tabular-nums">{row.from}</span>
              <ArrowRight className="h-4 w-4 shrink-0 text-sb-accent" aria-label="pasa a" />
              <span className="font-semibold text-sb-text tabular-nums">{row.to}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
