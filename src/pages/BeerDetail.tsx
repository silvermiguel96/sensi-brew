import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Beer, ChevronDown, Gauge } from 'lucide-react'
import { catalogs, getBeerById } from '../data/beers'
import { srmMid, srmToColor } from '../lib/srm'
import { DetailBar } from '../components/DetailBar'
import { BeerGlass } from '../components/BeerGlass'
import { PairingCard } from '../components/PairingCard'
import { SensoryBars } from '../components/SensoryBars'
import { GuideDiff } from '../components/GuideDiff'
import { SectionTitle } from '../components/SectionTitle'
import { VitalStats } from '../components/VitalStats'
import { SrmColorPill } from '../components/SrmColorPill'
import { SensoryTabs } from '../components/SensoryTabs'
import { SuggestedDishes } from '../components/SuggestedDishes'
import { usePageMeta } from '../hooks/usePageMeta'
import { readStorage, writeStorage } from '../lib/storage'
import type { Guide } from '../types/beer'

const TECH_OPEN_KEY = 'sensibrew-tech-open'

interface BeerDetailProps {
  guide: Guide
  setGuide: (guide: Guide) => void
}

export function BeerDetail({ guide, setGuide }: BeerDetailProps) {
  const { id } = useParams<{ id: string }>()
  const reduceMotion = useReducedMotion()
  const beer = id ? getBeerById(guide, id) : undefined
  const otherGuide: Guide = guide === '2021' ? '2015' : '2021'
  const beerInOtherGuide = id ? getBeerById(otherGuide, id) : undefined
  // The technical sheet remembers whether it was left open (handy when judging).
  const [techOpen, setTechOpen] = useState(() => readStorage(TECH_OPEN_KEY) === '1')
  const toggleTech = () => {
    const next = !techOpen
    setTechOpen(next)
    writeStorage(TECH_OPEN_KEY, next ? '1' : '0')
  }

  usePageMeta(
    beer ? `${beer.name} (${beer.id}): con qué comida va, IBU, SRM y ABV — SensiBrew` : null,
    beer
      ? `Platos y maridajes para ${beer.name} (${beer.id}), con perfil sensorial, IBU, SRM y ABV según la guía BJCP ${beer.guide}.`
      : null,
  )

  if (!beer) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <Beer className="mx-auto h-10 w-10 text-sb-accent/70" aria-hidden />
        <h1 className="mt-4 text-xl font-bold text-sb-text">Ese estilo no está en la carta</h1>
        {beerInOtherGuide ? (
          <>
            <p className="mt-2 text-base text-sb-muted">
              El estilo “{id}” no existe en la edición {guide}, pero está en la edición {otherGuide} ({beerInOtherGuide.name}).
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setGuide(otherGuide)}
                className="btn-accent min-h-11 px-5 py-2.5 text-base"
              >
                Ver estilo en la edición {otherGuide}
              </button>
              <Link
                to="/"
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-sb-border px-5 py-2.5 text-base font-semibold text-sb-body transition-colors hover:bg-sb-fill hover:text-sb-text focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden /> Volver al inicio
              </Link>
            </div>
          </>
        ) : (
          <>
            <p className="mt-2 text-base text-sb-muted">
              El estilo “{id}” no existe en el catálogo local.
            </p>
            <Link
              to="/"
              className="btn-accent mt-6 min-h-11 px-5 py-2.5 text-base"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden /> Volver al inicio
            </Link>
          </>
        )}
      </div>
    )
  }

  const srm = beer.vitalStats.srm
  const color = srmToColor(srmMid(srm))
  const catalog = catalogs[guide]
  const idx = catalog.findIndex((b) => b.id === beer.id)
  const prev = catalog[(idx - 1 + catalog.length) % catalog.length]
  const next = catalog[(idx + 1) % catalog.length]

  const technicalBlock = (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <section className="glass-panel rounded-2xl p-5 sm:p-6">
        <SectionTitle title="Perfil sensorial" hint="toca para explorar" />
        <SensoryTabs profile={beer.sensoryProfile} />

        <div className="mt-5 flex flex-wrap gap-2 border-t border-sb-border pt-4">
          {beer.sensoryProfile.descriptors.map((d) => (
            <span
              key={d}
              className="rounded-full bg-sb-fill px-3 py-1.5 text-sm font-medium text-sb-muted"
            >
              {d}
            </span>
          ))}
        </div>
      </section>

      <aside className="glass-panel h-fit divide-y divide-sb-border rounded-2xl">
        <div className="p-5">
          <SectionTitle title="Intensidad" hint="escala 0–5" />
          <div className="mt-4">
            <SensoryBars intensity={beer.sensoryProfile.intensity} color={color} />
          </div>
        </div>

        <div className="p-5">
          <SectionTitle icon={<Gauge className="h-4 w-4" />} title="Estadísticas" />
          <div className="mt-4">
            <VitalStats stats={beer.vitalStats} />
          </div>
        </div>
      </aside>

      <div className="lg:col-span-2">
        <GuideDiff beer={beer} />
      </div>
    </div>
  )

  return (
    <AnimatePresence mode="wait">
      <motion.article
        key={beer.id}
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={reduceMotion ? undefined : { opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="mx-auto w-full max-w-6xl px-4 pt-6 pb-20 sm:px-6"
      >
        <DetailBar title={`${beer.name} (${beer.id}) — SensiBrew`} />

        <header
          className="glass-panel relative mt-4 overflow-hidden rounded-2xl p-5 pt-7 sm:p-8 sm:pt-10"
          style={{
            background: `linear-gradient(to bottom, ${color} 0 10px, color-mix(in srgb, ${color} 20%, var(--sb-card)) 10px)`,
          }}
        >
          <div className="relative flex flex-col items-center gap-6 text-center sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-12 sm:text-left">
            <motion.div
              className="flex shrink-0 flex-col items-center gap-3"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.8, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.25, 1, 0.5, 1] }}
            >
              <BeerGlass
                srm={srmMid(srm)}
                type={beer.glass.type}
                className="h-44 w-28 sm:h-72 sm:w-44 lg:h-80 lg:w-52"
              />
              {beerInOtherGuide && (
                <button
                  type="button"
                  onClick={() => setGuide(otherGuide)}
                  className="min-h-11 cursor-pointer rounded-full border border-sb-border px-4 py-2 text-sm font-semibold text-sb-accent transition-colors hover:bg-sb-fill hover:text-sb-text focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
                >
                  También en la edición {otherGuide} <span aria-hidden>↗</span>
                </button>
              )}
            </motion.div>

            <div className="min-w-0 flex-1">
              <span className="rounded-md bg-sb-brand/10 px-2.5 py-1.5 text-sm font-bold tracking-widest text-sb-accent uppercase">
                Estilo {beer.id}
              </span>
              <h1 className="mt-2.5 font-serif text-3xl font-medium tracking-normal text-sb-title sm:text-4xl">
                {beer.name}
              </h1>
              <p className="mt-1 text-base font-medium text-sb-muted">{beer.category}</p>

              <div className="mt-4 flex justify-center sm:justify-start">
                {srm ? (
                  <SrmColorPill hex={color} min={srm[0]} max={srm[1]} />
                ) : (
                  <p className="text-base font-medium text-sb-muted">Color variable</p>
                )}
              </div>

              <div className="mt-4 max-w-md">
                <p className="text-xs font-bold tracking-widest text-sb-accent uppercase">
                  Vaso
                </p>
                <p className="mt-1 text-base font-semibold text-sb-text">
                  {beer.glass.type}
                  <span className="font-medium text-sb-muted">
                    {' '}
                    · {beer.glass.capacityMl} ml
                  </span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-sb-muted">
                  {beer.glass.reason}
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="mt-10">
          <SuggestedDishes dishes={beer.suggestedDishes} />
        </div>

        <div className="mt-10">
          {beer.pairings.map((pairing) => (
            <PairingCard
              key={pairing.dish}
              pairing={pairing}
              title="La favorita"
            />
          ))}
        </div>

        <div className="mt-10">
          <button
            type="button"
            aria-expanded={techOpen}
            aria-controls="tech-sheet-panel"
            onClick={toggleTech}
            className="glass-panel flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl px-5 py-4 text-left focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none"
          >
            <span>
              <span className="block font-serif text-lg font-semibold text-sb-title">Ficha técnica</span>
              <span className="mt-0.5 block text-sm text-sb-muted">
                Perfil sensorial, intensidad, cifras y cambios 2015 vs 2021
              </span>
            </span>
            <ChevronDown
              className={`h-5 w-5 shrink-0 text-sb-muted transition-transform duration-200 ${
                techOpen ? 'rotate-180' : ''
              }`}
              aria-hidden
            />
          </button>

          <AnimatePresence initial={false}>
            {techOpen && (
              <motion.div
                id="tech-sheet-panel"
                initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-4">{technicalBlock}</div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <nav className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <Link
            to={`/estilo/${prev.id}`}
            className="glass-panel glow-hover group flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-2xl p-3 focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none sm:p-4"
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-sb-muted transition-transform group-hover:-translate-x-0.5" aria-hidden />
            <span className="min-w-0">
              <span className="block text-sm text-sb-muted">Anterior</span>
              <span className="block truncate text-base font-semibold text-sb-text group-hover:text-sb-accent">
                {prev.name}
              </span>
            </span>
          </Link>
          <Link
            to={`/estilo/${next.id}`}
            className="glass-panel glow-hover group flex min-h-16 min-w-0 flex-1 items-center gap-3 rounded-2xl p-3 text-left focus-visible:ring-2 focus-visible:ring-sb-focus focus-visible:outline-none sm:justify-end sm:p-4 sm:text-right"
          >
            <span className="min-w-0">
              <span className="block text-sm text-sb-muted">Siguiente</span>
              <span className="block truncate text-base font-semibold text-sb-text group-hover:text-sb-accent">
                {next.name}
              </span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 text-sb-muted transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </nav>
      </motion.article>
    </AnimatePresence>
  )
}
