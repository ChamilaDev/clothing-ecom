import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

function getQuery(): MediaQueryList | null {
  return typeof window !== 'undefined' && 'matchMedia' in window ? window.matchMedia(QUERY) : null
}

function subscribe(onChange: () => void) {
  const query = getQuery()
  query?.addEventListener('change', onChange)
  return () => query?.removeEventListener('change', onChange)
}

/** Current value outside React (event handlers in non-component code, GSAP setup). */
export function prefersReducedMotion(): boolean {
  return getQuery()?.matches ?? false
}

/**
 * True when the user asked for reduced motion (`prefers-reduced-motion: reduce`). Updates live
 * when the system setting changes. Every animation checks it: with reduced motion there is no
 * smooth scroll, no slides, parallax, pinning or autoplay loops, only short fades.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, prefersReducedMotion, () => false)
}
