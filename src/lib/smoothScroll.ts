import Lenis from 'lenis'
import { gsap, ScrollTrigger } from './gsap'
import { cubicBezier, DURATION, EASE } from './motion'

/**
 * One Lenis instance for the whole app, driven by GSAP's ticker so Lenis and ScrollTrigger
 * share a frame. It only exists while smooth scroll is on (never with reduced motion): code
 * that scrolls should go through `scrollToY` / `scrollToElement`, which fall back to native
 * instant scrolling when there is no Lenis.
 */
let lenis: Lenis | null = null
let tick: ((time: number) => void) | null = null
const listeners = new Set<() => void>()

const notify = () => listeners.forEach((listener) => listener())
const easeMove = cubicBezier(EASE.move)

export function startSmoothScroll(): Lenis {
  if (lenis) return lenis
  const instance = new Lenis({
    // Panels with their own scroll (drawer list, filter sheet, gallery) scroll natively.
    allowNestedScroll: true,
    // Internal link clicks stop any leftover wheel momentum.
    stopInertiaOnNavigate: true,
    // We decide about reduced motion ourselves (Lenis isn't created at all then).
    respectReducedMotion: false,
  })
  instance.on('scroll', ScrollTrigger.update)
  tick = (time) => instance.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)
  lenis = instance
  notify()
  return instance
}

export function stopSmoothScroll() {
  if (!lenis) return
  if (tick) gsap.ticker.remove(tick)
  gsap.ticker.lagSmoothing(500, 33) // GSAP's default
  lenis.destroy()
  lenis = null
  tick = null
  notify()
  ScrollTrigger.refresh()
}

export function getLenis(): Lenis | null {
  return lenis
}

export function subscribeLenis(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** Pause or resume smooth scroll (while a dialog locks the page). */
export function setSmoothScrollPaused(paused: boolean) {
  if (!lenis) return
  if (paused) lenis.stop()
  else lenis.start()
}

type ScrollOptions = {
  /** Jump without animating. Always the case without Lenis. */
  immediate?: boolean
}

/** Scroll the page to `y`. */
export function scrollToY(y: number, { immediate = false }: ScrollOptions = {}) {
  if (lenis) {
    // The new page may be taller than Lenis last measured; re-measure so `y` isn't clamped.
    lenis.resize()
    lenis.scrollTo(y, { immediate, force: true, duration: 1, easing: easeMove })
  } else {
    window.scrollTo({ top: y, behavior: 'instant' })
  }
}

/** Space to leave above an element: its scroll-margin-top, else the sticky header plus 16px. */
function topGap(el: HTMLElement): number {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop)
  if (margin > 0) return margin
  const header = parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--header-h'),
  )
  return (Number.isNaN(header) ? 0 : header) + 16
}

/**
 * Scroll an element into view: its top below the sticky header (`start`), or centred in the
 * window (`center`).
 */
export function scrollToElement(
  el: HTMLElement,
  { block = 'start', immediate = false }: ScrollOptions & { block?: 'start' | 'center' } = {},
) {
  const rect = el.getBoundingClientRect()
  const offset =
    block === 'center' ? -Math.max(0, (window.innerHeight - rect.height) / 2) : -topGap(el)
  const y = Math.max(0, window.scrollY + rect.top + offset)
  if (lenis) {
    lenis.resize()
    lenis.scrollTo(y, {
      immediate,
      force: true,
      duration: Math.min(1.2, DURATION.slow + Math.abs(rect.top) / 4000),
      easing: easeMove,
    })
  } else {
    window.scrollTo({ top: y, behavior: 'instant' })
  }
}
