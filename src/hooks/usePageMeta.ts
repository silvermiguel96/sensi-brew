import { useEffect } from 'react'

const SITE_URL = 'https://sensibrew.app'

/**
 * Sets the tab title, meta description and canonical URL (current path).
 * If title or description is null the document is left untouched.
 * Everything is restored on unmount.
 */
export function usePageMeta(title: string | null, description: string | null) {
  useEffect(() => {
    if (!title || !description) return
    const prevTitle = document.title
    document.title = title
    const meta = document.querySelector('meta[name="description"]')
    const prev = meta?.getAttribute('content') ?? null
    meta?.setAttribute('content', description)
    const canonical = document.querySelector('link[rel="canonical"]')
    const prevCanonical = canonical?.getAttribute('href') ?? null
    canonical?.setAttribute('href', `${SITE_URL}${window.location.pathname.replace(/(.)\/$/, '$1')}`)
    return () => {
      document.title = prevTitle
      if (meta && prev) meta.setAttribute('content', prev)
      if (canonical && prevCanonical) canonical.setAttribute('href', prevCanonical)
    }
  }, [title, description])
}
