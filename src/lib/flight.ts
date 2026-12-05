import { animate, type AnimationPlaybackControlsWithThen } from 'motion'
import { prefersReducedMotion } from '@/hooks/useReducedMotion'
import { DURATION, EASE } from './motion'

/**
 * Flying images: a copy of an image, fixed above the page, that moves from one place on screen
 * to another with transforms only. Two uses:
 * - opening a product: the card image grows into the product gallery image;
 * - adding to the bag: the gallery image flies into the header bag icon.
 * Nothing flies with reduced motion. Plain DOM on purpose: the copy must outlive the page
 * that started it (the old page fades out and unmounts while the image is in the air).
 */

type Box = { left: number; top: number; width: number; height: number }

/** Mark parts of a source image that shouldn't be copied (hover image, buttons). */
export const FLIGHT_SKIP = 'data-flight-skip'

function makeCopy(source: HTMLElement, box: Box): HTMLElement {
  const copy = source.cloneNode(true) as HTMLElement
  copy.querySelectorAll(`[${FLIGHT_SKIP}]`).forEach((node) => node.remove())
  copy.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'))
  copy.removeAttribute('id')
  copy.setAttribute('aria-hidden', 'true')
  copy.setAttribute('data-flight', '')
  copy.className = `${copy.className} overflow-hidden rounded-card`
  Object.assign(copy.style, {
    position: 'fixed',
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    margin: '0',
    zIndex: '45', // above the sticky header (40), below dialogs (50)
    pointerEvents: 'none',
    transformOrigin: '0 0',
    translate: 'none',
    scale: 'none',
    transition: 'none',
    opacity: '1',
  })
  document.body.appendChild(copy)
  return copy
}

function onScreen(rect: DOMRect): boolean {
  return rect.width > 0 && rect.bottom > 0 && rect.top < window.innerHeight
}

/** The product gallery image currently in view (desktop main image or the active slide). */
export function findGalleryImage(): HTMLElement | null {
  const images = document.querySelectorAll<HTMLElement>('[data-gallery-image]')
  for (const image of images) {
    const rect = image.getBoundingClientRect()
    if (rect.width > 0 && rect.left >= -1 && rect.right <= window.innerWidth + 1) return image
  }
  return null
}

/** How far the entering page is still shifted by its enter animation (PageTransition). */
function pageShift(): number {
  const page = document.querySelector('main > div')
  if (!page) return 0
  const transform = getComputedStyle(page).transform
  return transform === 'none' ? 0 : new DOMMatrix(transform).m42
}

// ---------------------------------------------------------------- opening a product

let pending: { slug: string; copy: HTMLElement; timer: number } | null = null

function fadeAway(copy: HTMLElement) {
  void animate(copy, { opacity: 0 }, { duration: DURATION.fast, ease: EASE.exit }).then(() =>
    copy.remove(),
  )
}

/** Drop a waiting copy (the product page never showed up). */
export function cancelOpenFlight() {
  if (!pending) return
  window.clearTimeout(pending.timer)
  fadeAway(pending.copy)
  pending = null
}

/**
 * On a product card click: float a copy of the card image where it is, above the fading page.
 * The product gallery then calls `landOpenFlight` to grow it into place.
 */
export function startOpenFlight(slug: string, source: HTMLElement | null) {
  cancelOpenFlight()
  if (!source || prefersReducedMotion()) return
  const rect = source.getBoundingClientRect()
  if (!onScreen(rect)) return
  const copy = makeCopy(source, rect)
  pending = { slug, copy, timer: window.setTimeout(cancelOpenFlight, 1500) }
}

/**
 * From the product gallery, once mounted: grow the waiting copy (if it is for this product)
 * into `target`, which stays hidden until the copy lands. Returns a cleanup for the effect.
 * Starts on the next frame, after the new page has scrolled to the top; a cleanup before then
 * leaves the copy waiting (React Strict Mode runs effects twice).
 */
export function landOpenFlight(slug: string, getTarget: () => HTMLElement | null): () => void {
  if (!pending) return () => {}
  if (pending.slug !== slug) {
    cancelOpenFlight()
    return () => {}
  }
  let controls: AnimationPlaybackControlsWithThen | null = null
  let target: HTMLElement | null = null
  let copy: HTMLElement | null = null

  const frame = requestAnimationFrame(() => {
    target = getTarget()
    if (!pending || !target) return cancelOpenFlight()
    copy = pending.copy
    window.clearTimeout(pending.timer)
    pending = null

    const from = copy.getBoundingClientRect()
    const to = target.getBoundingClientRect()
    target.style.visibility = 'hidden'
    controls = animate(
      copy,
      {
        x: to.left - from.left,
        y: to.top - pageShift() - from.top,
        scaleX: to.width / from.width,
        scaleY: to.height / from.height,
      },
      { duration: DURATION.slow, ease: EASE.enter },
    )
    void controls.then(() => {
      if (target) target.style.visibility = ''
      copy?.remove()
    })
  })

  return () => {
    cancelAnimationFrame(frame)
    if (controls) {
      controls.stop()
      if (target) target.style.visibility = ''
      copy?.remove()
    }
  }
}

// ---------------------------------------------------------------- adding to the bag

let inFlight = 0
let landed = 0
const listeners = new Set<() => void>()

/** Subscribe to bag landings (the header badge bumps on each). */
export function subscribeBagLandings(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** How many images have landed in the bag so far. */
export function getBagLandings(): number {
  return landed
}

/** True while an image is on its way to the bag (its bump comes when it lands). */
export function isFlyingToBag(): boolean {
  return inFlight > 0
}

/**
 * Fly a copy of `image` into the header bag icon on a slight arc, shrinking and fading at the
 * end. If the image is off screen (phone sticky bar), it starts small at `origin` (the button).
 */
export function flyToBag(image: HTMLElement | null, origin?: Element | null) {
  if (!image || prefersReducedMotion()) return
  const bag = [...document.querySelectorAll<HTMLElement>('[data-bag-button]')].find((el) =>
    onScreen(el.getBoundingClientRect()),
  )
  if (!bag) return

  const rect = image.getBoundingClientRect()
  let from: Box = rect
  const halfVisible =
    rect.width > 0 &&
    rect.top < window.innerHeight - rect.height / 2 &&
    rect.bottom > rect.height / 2
  if (!halfVisible) {
    if (!origin) return
    const o = origin.getBoundingClientRect()
    from = {
      left: o.left + o.width / 2 - 28,
      top: o.top + o.height / 2 - 35,
      width: 56,
      height: 70,
    }
  }

  const copy = makeCopy(image, from)
  const b = bag.getBoundingClientRect()
  const scale = 32 / from.width
  inFlight++
  void animate(
    copy,
    {
      x: b.left + b.width / 2 - from.left - (from.width * scale) / 2,
      y: b.top + b.height / 2 - from.top - (from.height * scale) / 2,
      scale,
      opacity: [1, 1, 0],
    },
    {
      duration: 0.65,
      // Sideways fast, upwards late: the copy travels on a curve rather than a straight line.
      x: { duration: 0.65, ease: [0.2, 0.6, 0.35, 1] },
      y: { duration: 0.65, ease: [0.6, 0, 0.8, 0.6] },
      scale: { duration: 0.65, ease: EASE.move },
      opacity: { duration: 0.65, times: [0, 0.8, 1] },
    },
  ).then(() => {
    copy.remove()
    inFlight--
    landed++
    listeners.forEach((listener) => listener())
  })
}
