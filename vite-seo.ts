/**
 * Build-time SEO for the SPA (no SSR, no extra dependencies):
 * - preloads the two variable fonts used above the fold;
 * - writes a static HTML page per public route (home, /estilos, /estilo/:id)
 *   with its own <title>, description, canonical, Open Graph and JSON-LD, plus
 *   readable content inside #root that React replaces on mount. Crawlers and
 *   AI agents that do not run JS still get the real text, and the first paint
 *   no longer waits for the JS bundle;
 * - emits sitemap.xml and llms-full.txt generated from the catalog JSON, so
 *   they can never drift from the data.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

export const SITE_URL = 'https://sensibrew.app'

interface SeoDish {
  name: string
  principle: string
  affinity: number
  local?: true
}

interface SeoBeer {
  id: string
  name: string
  category: string
  guide: string
  vitalStats: Record<'ibu' | 'srm' | 'abv', [number, number] | null>
  sensoryProfile: {
    appearance: string
    aroma: string
    flavor: string
    mouthfeel: string
    descriptors: string[]
  }
  pairings: Array<{ dish: string; chemistry: string }>
  suggestedDishes: SeoDish[]
  glass: { type: string; capacityMl: number; reason: string }
}

interface RouteMeta {
  path: string
  title: string
  description: string
  jsonLd: object
  body: string
}

const GENERIC_PRINCIPLES = new Set(['Maridaje estrella', 'Sugerencia general'])

function loadCatalog(guide: '2015' | '2021'): SeoBeer[] {
  const file = new URL(`./src/data/beers-${guide}.json`, import.meta.url)
  return JSON.parse(readFileSync(file, 'utf8')) as SeoBeer[]
}

function esc(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function range(r: [number, number] | null, unit = ''): string {
  return r ? `${r[0]}–${r[1]}${unit}` : 'variable'
}

/** Cuts at a word boundary so meta descriptions stay under ~155 chars. */
function clip(text: string, max = 155): string {
  if (text.length <= max) return text
  return `${text.slice(0, text.lastIndexOf(' ', max - 1))}…`
}

function topDishes(beer: SeoBeer, count: number): SeoDish[] {
  return [...beer.suggestedDishes]
    .sort((a, b) => b.affinity - a.affinity || Number(!!b.local) - Number(!!a.local))
    .slice(0, count)
}

/** Static header with the same height as the React one: no layout shift. */
const STATIC_HEADER = `<header class="sticky top-0 z-50 border-b border-sb-border bg-sb-bg"><div class="mx-auto flex h-16 w-full max-w-6xl items-center px-4 sm:px-6"><a href="/" class="font-serif text-lg font-bold tracking-tight text-sb-title">Sensi<span class="text-sb-accent">Brew</span></a></div></header>`

const HOME_DESCRIPTION =
  'Dinos qué vas a comer y te decimos qué cerveza pedir: maridajes de cerveza y comida para Medellín, con platos paisas y los estilos de las guías BJCP 2015 y 2021.'

function homeRoute(): RouteMeta {
  return {
    path: '/',
    title: 'SensiBrew — ¿Qué cerveza va con tu comida? Maridajes en Medellín',
    description: HOME_DESCRIPTION,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': `${SITE_URL}/#website`,
          url: `${SITE_URL}/`,
          name: 'SensiBrew',
          description: HOME_DESCRIPTION,
          inLanguage: 'es',
        },
        {
          '@type': 'WebApplication',
          name: 'SensiBrew',
          url: `${SITE_URL}/`,
          applicationCategory: 'LifestyleApplication',
          operatingSystem: 'Web, Android, iOS',
          inLanguage: 'es',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'COP' },
        },
      ],
    },
    // Same classes and spacing as the React hero, so the swap does not shift.
    body: `<div class="mx-auto w-full max-w-6xl px-4 pt-8 pb-20 sm:px-6"><div class="lg:pt-6 lg:max-w-[54%]"><p class="text-sm font-bold tracking-widest text-sb-accent uppercase">Maridajes de cerveza · Medellín</p><h1 class="text-balance mt-2 font-serif text-5xl leading-[1.02] font-bold tracking-tight text-sb-title sm:text-6xl xl:text-7xl">¿Qué hay en la mesa?</h1><p class="text-balance mt-4 max-w-lg text-lg leading-relaxed text-sb-body">Busca un plato o una cerveza y te decimos con qué va. Sin pose de sommelier.</p><p class="mt-6"><a class="font-semibold text-sb-accent underline" href="/estilos">Ver todos los estilos de cerveza</a></p></div></div>`,
  }
}

function stylesRoute(beers: SeoBeer[]): RouteMeta {
  const items = beers
    .map((b) => `<li><a class="text-sb-text underline" href="/estilo/${b.id}">${esc(b.name)}</a> <span class="text-sb-muted">· ${b.id} · ${esc(b.category)}</span></li>`)
    .join('')
  const description = `Los ${beers.length} estilos de cerveza con su color, sabores, IBU, SRM y ABV, y los platos con los que van mejor. Guías BJCP 2015 y 2021.`
  return {
    path: '/estilos',
    title: 'Estilos de cerveza: sabores, color y con qué comida van — SensiBrew',
    description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Estilos de cerveza',
      url: `${SITE_URL}/estilos`,
      description,
      inLanguage: 'es',
      isPartOf: { '@id': `${SITE_URL}/#website` },
    },
    body: `<div class="mx-auto w-full max-w-6xl px-4 pt-8 pb-20 sm:px-6"><h1 class="font-serif text-4xl font-bold tracking-tight text-sb-title sm:text-5xl">Estilos de cerveza</h1><p class="mt-3 max-w-xl text-lg leading-relaxed text-sb-body">Cada estilo con su color, sus sabores y los platos con los que va.</p><ul class="mt-6 space-y-1.5 text-base">${items}</ul></div>`,
  }
}

function styleRoute(beer: SeoBeer): RouteMeta {
  const { ibu, srm, abv } = beer.vitalStats
  const dishes = topDishes(beer, 6)
  const star = beer.pairings[0]
  const profile = beer.sensoryProfile
  const url = `${SITE_URL}/estilo/${beer.id}`
  const description = clip(
    `${beer.name}: ${profile.descriptors.slice(0, 3).join(', ').toLowerCase()}. Va con ${dishes
      .slice(0, 3)
      .map((d) => d.name.toLowerCase())
      .join(', ')}. IBU ${range(ibu)}, ABV ${range(abv, ' %')}.`,
  )
  const dishItems = dishes
    .map((d) => `<li><strong>${esc(d.name)}</strong>${d.local ? ' (paisa)' : ''}${GENERIC_PRINCIPLES.has(d.principle) ? '' : ` — ${esc(d.principle)}`}</li>`)
    .join('')

  return {
    path: `/estilo/${beer.id}`,
    title: `${beer.name} (${beer.id}): con qué comida va, IBU, SRM y ABV — SensiBrew`,
    description,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebPage',
          name: `${beer.name} (${beer.id})`,
          url,
          description,
          inLanguage: 'es',
          isPartOf: { '@id': `${SITE_URL}/#website` },
          about: { '@type': 'Thing', name: `${beer.name} (estilo de cerveza)` },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Estilos', item: `${SITE_URL}/estilos` },
            { '@type': 'ListItem', position: 3, name: beer.name, item: url },
          ],
        },
      ],
    },
    body: `<article class="mx-auto w-full max-w-3xl px-4 pt-8 pb-20 text-base leading-relaxed text-sb-body sm:px-6"><p class="text-sm font-bold tracking-widest text-sb-accent uppercase">Estilo ${beer.id} · ${esc(beer.category)}</p><h1 class="mt-2 font-serif text-4xl font-bold text-sb-title">${esc(beer.name)}</h1><p class="mt-2">${esc(profile.descriptors.join(' · '))}</p><p class="mt-2">IBU ${range(ibu)} · Color SRM ${range(srm)} · Alcohol ${range(abv, ' %')} · Vaso: ${esc(beer.glass.type)}</p><h2 class="mt-6 font-serif text-2xl font-semibold text-sb-title">Con qué va</h2><ul class="mt-2 list-disc pl-5">${dishItems}</ul>${
      star
        ? `<h2 class="mt-6 font-serif text-2xl font-semibold text-sb-title">La favorita: ${esc(star.dish)}</h2><p class="mt-2">${esc(star.chemistry)}</p>`
        : ''
    }<h2 class="mt-6 font-serif text-2xl font-semibold text-sb-title">Perfil sensorial</h2><p class="mt-2"><strong>Apariencia:</strong> ${esc(profile.appearance)}</p><p class="mt-2"><strong>Aroma:</strong> ${esc(profile.aroma)}</p><p class="mt-2"><strong>Sabor:</strong> ${esc(profile.flavor)}</p><p class="mt-2"><strong>En boca:</strong> ${esc(profile.mouthfeel)}</p><p class="mt-6"><a class="font-semibold text-sb-accent underline" href="/estilos">Ver todos los estilos</a></p></article>`,
  }
}

/** Route-specific <head> tags, between the <!--seo--> markers of index.html. */
function seoHead(route: RouteMeta): string {
  const url = `${SITE_URL}${route.path === '/' ? '/' : route.path}`
  const title = esc(route.title)
  const description = esc(route.description)
  return `<!--seo-->
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <link rel="canonical" href="${url}" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${url}" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <script type="application/ld+json">${JSON.stringify(route.jsonLd)}</script>
    <!--/seo-->`
}

function renderPage(template: string, route: RouteMeta): string {
  return template
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, seoHead(route))
    .replace(/<!--app-->[\s\S]*?<!--\/app-->/, `<!--app-->${STATIC_HEADER}<main>${route.body}</main><!--/app-->`)
}

function sitemap(paths: string[], lastmod: string): string {
  const urls = paths
    .map((p) => `  <url>\n    <loc>${SITE_URL}${p}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

function llmsFull(beers2021: SeoBeer[], beers2015: SeoBeer[]): string {
  const styles = beers2021
    .map((b) => {
      const { ibu, srm, abv } = b.vitalStats
      const dishes = topDishes(b, 6)
        .map((d) => `  - ${d.name}${d.local ? ' (paisa)' : ''}${GENERIC_PRINCIPLES.has(d.principle) ? '' : `: ${d.principle.toLowerCase()}`}`)
        .join('\n')
      const star = b.pairings[0]
      return `### ${b.name} (${b.id})\n\n` + [
        `URL: ${SITE_URL}/estilo/${b.id}`,
        `Categoría: ${b.category} · IBU ${range(ibu)} · SRM ${range(srm)} · ABV ${range(abv, ' %')} · Vaso: ${b.glass.type}`,
        `Sabores: ${b.sensoryProfile.descriptors.join(', ')}`,
        `Sabor: ${b.sensoryProfile.flavor}`,
        'Con qué comida va:',
        dishes,
        star ? `La favorita: ${star.dish}. ${star.chemistry}` : '',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n\n')
  const only2015 = beers2015
    .filter((b) => !beers2021.some((n) => n.id === b.id))
    .map((b) => `- ${b.name} (${b.id})`)
    .join('\n')

  return `# SensiBrew — catálogo completo de maridajes de cerveza

> Qué cerveza pedir con cada comida. ${beers2021.length} estilos de la guía BJCP 2021 con sabores, cifras (IBU, SRM, ABV), vaso recomendado y los platos con los que mejor van, incluidos platos paisas de Medellín. Contenido en español. Sitio: ${SITE_URL}/

## Estilos (guía BJCP 2021)

${styles}

## Estilos que solo existen en la edición 2015

En la app se ven eligiendo «Edición 2015» en la cabecera.

${only2015}
`
}

export function seo(): Plugin {
  const beers2021 = loadCatalog('2021')
  const beers2015 = loadCatalog('2015')
  const routes = [homeRoute(), stylesRoute(beers2021), ...beers2021.map(styleRoute)]
  let outDir = 'dist'

  return {
    name: 'sensibrew-seo',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      outDir = config.build.outDir
    },
    // Home: static hero + font preloads in the very index.html the service
    // worker precaches (this runs before the SW manifest is computed).
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const fonts = Object.keys(ctx.bundle ?? {})
          .filter((f) => f.endsWith('.woff2'))
          .map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin />`)
          .join('\n    ')
        return renderPage(html, routes[0]).replace('<!--seo-->', `${fonts}\n    <!--seo-->`)
      },
    },
    generateBundle() {
      const lastmod = new Date().toISOString().slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(routes.map((r) => r.path), lastmod) })
      this.emitFile({ type: 'asset', fileName: 'llms-full.txt', source: llmsFull(beers2021, beers2015) })
    },
    // Other routes: one static page each, written next to index.html.
    // They are left out of the SW precache (see globIgnores).
    closeBundle() {
      const template = readFileSync(join(outDir, 'index.html'), 'utf8')
      for (const route of routes.slice(1)) {
        const dir = join(outDir, route.path)
        mkdirSync(dir, { recursive: true })
        writeFileSync(join(dir, 'index.html'), renderPage(template, route))
      }
    },
  }
}
