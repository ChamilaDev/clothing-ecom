import { useEffect } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import {
  scrollToElement,
  setSmoothScrollPaused,
  startSmoothScroll,
  stopSmoothScroll,
} from '@/lib/smoothScroll'

/**
 * Turns Lenis smooth scrolling on, except with reduced motion (it switches live when the
 * setting changes). While it runs it also:
 * - pauses while a dialog locks the page (Radix sets `data-scroll-locked` on <body>);
 * - smooth-scrolls same-page `#anchor` links, leaving room for the sticky header.
 */
export function SmoothScroll() {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (reduce) return
    startSmoothScroll()

    const body = document.body
    const syncLock = () => setSmoothScrollPaused(body.hasAttribute('data-scroll-locked'))
    syncLock()
    const observer = new MutationObserver(syncLock)
    observer.observe(body, { attributes: true, attributeFilter: ['data-scroll-locked'] })

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(link instanceof HTMLAnchorElement) || link.target === '_blank') return
      const url = new URL(link.href)
      const here = window.location
      if (!url.hash || url.pathname !== here.pathname || url.search !== here.search) return
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)))
      if (!target) return
      event.preventDefault()
      scrollToElement(target)
    }
    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      observer.disconnect()
      stopSmoothScroll()
    }
  }, [reduce])

  return null
}
