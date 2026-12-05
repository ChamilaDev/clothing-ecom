import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType, type Location } from 'react-router'
import { scrollToElement, scrollToY } from '@/lib/smoothScroll'

/**
 * Scroll handling on navigation (replaces React Router's <ScrollRestoration>, which would scroll
 * while the old page is still fading out):
 * - a new path starts at the top, and focus moves to <main> when the page itself changed;
 * - Back / Forward return to where you were on that history entry (also after a reload);
 * - `#hash` URLs scroll to that element, below the sticky header;
 * - query-only changes (filters, sort, colour) keep the position.
 */

const STORAGE_KEY = 'tint-scroll'

function loadPositions(): Map<string, number> {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return new Map(raw ? (JSON.parse(raw) as [string, number][]) : [])
  } catch {
    return new Map()
  }
}

const positions = loadPositions()

function savePositions() {
  try {
    // Keep the most recent 50 entries.
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...positions].slice(-50)))
  } catch {
    // Storage full or blocked: restoring still works within this page load.
  }
}

/**
 * Positions are stored per history entry *and* URL: the first entry of every fresh page load
 * has the key "default", so the key alone would restore one URL's position on another.
 */
function entryId(location: Location): string {
  return `${location.key}|${location.pathname}${location.search}`
}

if (typeof window !== 'undefined' && 'scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

/**
 * Records the scroll position of each history entry as you leave it. Call once, in the layout
 * (above the page transition, so it runs before the old page fades out).
 */
export function useSaveScrollPosition() {
  const location = useLocation()

  const id = entryId(location)

  useLayoutEffect(() => {
    const key = id
    const onHide = () => {
      positions.set(key, window.scrollY)
      savePositions()
    }
    window.addEventListener('pagehide', onHide)
    return () => {
      window.removeEventListener('pagehide', onHide)
      positions.delete(key) // re-insert so the newest entries sort last
      positions.set(key, window.scrollY)
      savePositions()
    }
  }, [id])
}

/**
 * The page-transition key for a path. Shop categories share one page, so switching category
 * swaps the grid in place instead of fading the whole page.
 */
export function pageKey(pathname: string): string {
  return pathname.startsWith('/shop/') ? '/shop' : pathname
}

/** How this document was loaded: only a reload or Back/Forward into the site restores scroll. */
function documentRestores(): boolean {
  const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  return entry?.type === 'reload' || entry?.type === 'back_forward'
}

let handled: { key: string; pathname: string; page: string } | null = null

function hashTarget(location: Location): HTMLElement | null {
  if (!location.hash) return null
  try {
    return document.getElementById(decodeURIComponent(location.hash.slice(1)))
  } catch {
    return null
  }
}

/**
 * Applies the scroll for the current location once its page is on screen. Called by the page
 * transition wrapper of the page that is entering (`present`), keyed by `page`; runs before paint.
 */
export function useRouteScroll(page: string, present: boolean) {
  const location = useLocation()
  const navigation = useNavigationType()

  useLayoutEffect(() => {
    if (!present) return
    const previous = handled
    if (previous?.key === location.key) return // already handled (Strict Mode, re-render)
    handled = { key: location.key, pathname: location.pathname, page }

    const firstLoad = previous === null
    const pathChanged = previous?.pathname !== location.pathname
    const pageChanged = previous?.page !== page
    const target = hashTarget(location)

    if (navigation === 'POP') {
      const saved = firstLoad && !documentRestores() ? undefined : positions.get(entryId(location))
      if (saved !== undefined) scrollToY(saved, { immediate: true })
      else if (target) scrollToElement(target, { immediate: true })
      else if (!firstLoad && pathChanged) scrollToY(0, { immediate: true })
      return
    }

    if (target) {
      // A link to a section: glide there on the same page, jump there on a new one.
      scrollToElement(target, { immediate: pathChanged })
      return
    }
    if (!pathChanged) return
    scrollToY(0, { immediate: true })
    if (pageChanged) {
      // Keyboard and screen-reader users start at the top of the new page too.
      document.getElementById('main')?.focus({ preventScroll: true })
    }
  }, [location, navigation, page, present])
}
