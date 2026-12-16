import { useRef, useState } from 'react'
import type { SensoryProfile } from '../types/beer'
import { AnimatePresence, m, useReducedMotion } from 'framer-motion'
import { Coffee, Eye, Waves, Wind } from 'lucide-react'

const TABS = [
  { key: 'appearance', label: 'Apariencia', icon: Eye },
  { key: 'aroma', label: 'Aroma', icon: Wind },
  { key: 'flavor', label: 'Sabor', icon: Coffee },
  { key: 'mouthfeel', label: 'En boca', icon: Waves },
] as const

type TabKey = (typeof TABS)[number]['key']

interface SensoryTabsProps {
  profile: SensoryProfile
}

/** Compact tabs condensing appearance, aroma, flavor and mouthfeel. */
export function SensoryTabs({ profile }: SensoryTabsProps) {
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState<TabKey>('appearance')
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  const activeIndex = TABS.findIndex((t) => t.key === active)

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    const dir = e.key === 'ArrowRight' ? 1 : -1
    const next = (activeIndex + dir + TABS.length) % TABS.length
    setActive(TABS[next].key)
    tabRefs.current[next]?.focus()
  }

  return (
    <div>
      <div
        role="tablist"
        aria-label="Descripción sensorial"
        onKeyDown={handleKeyDown}
        className="flex flex-wrap gap-1 rounded-full border border-sb-border bg-sb-fill-strong p-1.5"
      >
        {TABS.map((tab, i) => {
          const isActive = tab.key === active
          const Icon = tab.icon
          return (
            <button
              key={tab.key}
              ref={(el) => {
                tabRefs.current[i] = el
              }}
              role="tab"
              id={`sensory-tab-${tab.key}`}
              aria-selected={isActive}
              aria-controls={`sensory-panel-${tab.key}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActive(tab.key)}
              className={`relative flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 py-2.5 text-sm font-bold whitespace-nowrap transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none ${
                isActive ? 'text-sb-on-brand' : 'text-sb-muted hover:text-sb-text'
              }`}
            >
              {isActive && (
                // Pops in instead of sliding: a shared `layoutId` would need the
                // heavier domMax features chunk (~14 KB more, gzip).
                <m.span
                  className="absolute inset-0 rounded-full bg-sb-brand"
                  initial={reduceMotion ? false : { opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative flex items-center gap-1.5">
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </span>
            </button>
          )
        })}
      </div>

      <div className="relative mt-4 min-h-[7.5rem]">
        <AnimatePresence mode="wait">
          <m.div
            key={active}
            role="tabpanel"
            id={`sensory-panel-${active}`}
            aria-labelledby={`sensory-tab-${active}`}
            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, x: -14 }}
            transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
          >
            <p className="text-pretty text-base leading-relaxed text-sb-body">
              {profile[active]}
            </p>
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
