import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { cubicBezier, EASE } from './motion'

/**
 * GSAP, registered once. Import gsap and its plugins from here, never straight from 'gsap',
 * so every plugin is registered before it is used. Always animate inside `useGSAP` (with a
 * scope) so tweens, ScrollTriggers, pins and splits are reverted when the component unmounts.
 */
gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, DrawSVGPlugin)

/** The motion-token easings as GSAP eases: 'enter', 'exit', 'move' (docs/DESIGN.md §8). */
gsap.registerEase('enter', cubicBezier(EASE.enter))
gsap.registerEase('exit', cubicBezier(EASE.exit))
gsap.registerEase('move', cubicBezier(EASE.move))

/**
 * gsap.matchMedia conditions. Pinning and parallax also need `motion`: reduced motion turns
 * them off (and matchMedia reverts them live when the setting changes).
 */
export const MEDIA = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduce: '(prefers-reduced-motion: reduce)',
  /** Desktop that is tall enough for a pinned section below the sticky header. */
  pinnable: '(min-width: 1024px) and (min-height: 760px)',
} as const

export { DrawSVGPlugin, gsap, ScrollTrigger, SplitText, useGSAP }
