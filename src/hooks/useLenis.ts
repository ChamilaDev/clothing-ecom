import { useSyncExternalStore } from 'react'
import type Lenis from 'lenis'
import { getLenis, subscribeLenis } from '@/lib/smoothScroll'

/**
 * The app's Lenis instance, or `null` while smooth scroll is off (reduced motion). For plain
 * scrolling prefer `scrollToY` / `scrollToElement` from `@/lib/smoothScroll`, which work either way.
 */
export function useLenis(): Lenis | null {
  return useSyncExternalStore(subscribeLenis, getLenis, () => null)
}
