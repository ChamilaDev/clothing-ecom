/**
 * Motion tokens (docs/DESIGN.md §8) for Motion for React and GSAP.
 * The same values live as CSS variables and utilities in src/index.css
 * (`--motion-*`, `duration-*`, `ease-*`, `pressable`): change both together.
 */

/** Durations in seconds (Motion and GSAP both take seconds). */
export const DURATION = {
  /** Press-down scale on buttons, pills and options. */
  press: 0.1,
  /** Hover, small fades, page exit. */
  fast: 0.2,
  /** Most UI: page enter, dialogs, tabs, fold-outs. */
  base: 0.3,
  /** Large panels, progress bars, scroll reveals. */
  slow: 0.5,
} as const

type Bezier = [number, number, number, number]

/** Cubic-bezier easings, as Motion arrays. */
export const EASE = {
  /** Things arriving: fast start, soft settle. */
  enter: [0.22, 1, 0.36, 1] as Bezier,
  /** Things leaving. */
  exit: [0.4, 0, 1, 1] as Bezier,
  /** Moving from A to B (gallery scroll, Lenis). */
  move: [0.65, 0, 0.35, 1] as Bezier,
} as const

/** The same easings as GSAP / CSS strings. */
export const EASE_CSS = {
  enter: 'cubic-bezier(0.22, 1, 0.36, 1)',
  exit: 'cubic-bezier(0.4, 0, 1, 1)',
  move: 'cubic-bezier(0.65, 0, 0.35, 1)',
} as const

/** Default spring for Motion (drawer, pills, shared elements). */
export const SPRING = { type: 'spring', stiffness: 380, damping: 32 } as const

/** Critically damped spring for panels that slide in from an edge: no overshoot past the edge. */
export const PANEL_SPRING = { type: 'spring', stiffness: 380, damping: 40 } as const

/** Slide lengths in px. */
export const DISTANCE = {
  /** Page enter slide. */
  page: 12,
  /** Scroll reveal slide. */
  reveal: 24,
} as const

/** Delay between staggered children, in seconds. */
export const STAGGER = 0.08

/** Press-down scale (the CSS `pressable` utility uses the same value). */
export const PRESS_SCALE = 0.97

/**
 * `ease-move` as a function of t ∈ [0, 1], for APIs that want a function (Lenis).
 * Solves the cubic-bezier for x with Newton steps, then returns y.
 */
export function cubicBezier([x1, y1, x2, y2]: Bezier): (t: number) => number {
  const cx = 3 * x1
  const bx = 3 * (x2 - x1) - cx
  const ax = 1 - cx - bx
  const cy = 3 * y1
  const by = 3 * (y2 - y1) - cy
  const ay = 1 - cy - by
  const sampleX = (t: number) => ((ax * t + bx) * t + cx) * t
  const sampleY = (t: number) => ((ay * t + by) * t + cy) * t
  const slopeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx

  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let t = x
    for (let i = 0; i < 8; i++) {
      const err = sampleX(t) - x
      const d = slopeX(t)
      if (Math.abs(err) < 1e-5 || d === 0) break
      t -= err / d
    }
    return sampleY(Math.min(1, Math.max(0, t)))
  }
}
