import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig, type Plugin } from 'vite'
import { seo } from './vite-seo.ts'

function inlineCss(): Plugin {
  return {
    name: 'inline-css',
    apply: 'build',
    enforce: 'post',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (!ctx.bundle) return html
        let newHtml = html
        for (const [fileName, asset] of Object.entries(ctx.bundle)) {
          if (fileName.endsWith('.css') && 'source' in asset) {
            const cssContent =
              typeof asset.source === 'string'
                ? asset.source
                : asset.source.toString()
            const linkRegex = new RegExp(
              `<link[^>]*href=["'][^"']*${fileName}["'][^>]*>`,
              'i',
            )
            newHtml = newHtml.replace(linkRegex, `<style>${cssContent}</style>`)
            delete ctx.bundle[fileName]
          }
        }
        return newHtml
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    inlineCss(),
    seo(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'inline',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'SensiBrew — ¿Qué cerveza va con tu comida?',
        short_name: 'SensiBrew',
        description:
          'Dinos qué vas a comer y te decimos qué cerveza pedir. Maridajes de cerveza y comida, con platos paisas. Funciona sin internet.',
        lang: 'es',
        dir: 'ltr',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#fffbf2',
        background_color: '#fffbf2',
        categories: ['food', 'education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,ico,json}'],
        // Firebase is loaded only when the feedback widget opens; keep it out
        // of the offline shell so the SW does not grow for a network feature.
        // The per-route static pages and the social image are for crawlers:
        // offline, every route is served by the app shell (index.html).
        globIgnores: ['**/vendor-firebase*.js', 'estilo/**', 'estilos/**', 'og-image.png', 'ai-catalog.json'],
        // A new deploy takes over open tabs right away (index.html reloads
        // once on controllerchange), instead of serving the old cache.
        clientsClaim: true,
        skipWaiting: true,
        cleanupOutdatedCaches: true,
        navigateFallback: 'index.html',
        navigateFallbackDenylist: [
          /^\/\.well-known\//,
          /\/ai-catalog\.json$/,
          /\/llms(-full)?\.txt$/,
          /\/robots\.txt$/,
          /\/sitemap\.xml$/,
        ],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === 'document',
            handler: 'NetworkOnly',
          },
        ],
      },
    }),
  ],
  build: {
    modulePreload: {
      resolveDependencies(_filename, deps, { hostType }) {
        if (hostType === 'html') {
          return deps.filter(
            (dep) =>
              !dep.includes('vendor-firebase'),
          )
        }
        return deps
      },
    },
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase')) {
            return 'vendor-firebase'
          }
          if (/src\/data\/beers-\d{4}\.json/.test(id)) {
            return 'beers-data'
          }
        },
      },
    },
  },
})
