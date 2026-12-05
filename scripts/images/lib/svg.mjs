/** SVG string helpers shared by every drawing. */

export const r1 = (v) => Math.round(v * 10) / 10
export const pt = ([x, y]) => `${r1(x)} ${r1(y)}`
/** Mirror a point across the vertical line x = cx. */
export const mx = (cx, [x, y]) => [2 * cx - x, y]
export const add = ([x, y], [dx, dy], s = 1) => [x + dx * s, y + dy * s]
export const len = ([x, y]) => Math.hypot(x, y)
export const unit = ([x, y]) => {
  const l = Math.hypot(x, y) || 1
  return [x / l, y / l]
}
export const sub = ([x1, y1], [x2, y2]) => [x1 - x2, y1 - y2]
export const lerp = ([x1, y1], [x2, y2], t) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]

export const attrs = (o) =>
  Object.entries(o)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => `${k}="${typeof v === 'number' ? r1(v) : v}"`)
    .join(' ')

export const path = (d, a = {}) => `<path d="${d}" ${attrs(a)}/>`
export const g = (inner, a = {}) => `<g ${attrs(a)}>${inner}</g>`

/**
 * One drawing context per image: unique ids and shared <defs> (filters, gradients, patterns,
 * clip paths), written once at the top of the SVG.
 */
export class Ctx {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.defs = new Map()
    this.n = 0
  }
  uid(prefix) {
    this.n += 1
    return `${prefix}${this.n}`
  }
  def(id, markup) {
    if (!this.defs.has(id)) this.defs.set(id, markup)
    return id
  }
  clip(inner) {
    const id = this.uid('c')
    this.def(id, `<clipPath id="${id}">${inner}</clipPath>`)
    return `url(#${id})`
  }
  /** Gaussian blur of a given radius (for soft folds and shadows). */
  blur(sd) {
    const id = `b${Math.round(sd * 10)}`
    this.def(
      id,
      `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${r1(sd)}"/></filter>`,
    )
    return `url(#${id})`
  }
  /** Fine noise, clipped to whatever it is drawn in: fabric grain. */
  grain(freq = 0.85) {
    const id = `gr${Math.round(freq * 100)}`
    this.def(
      id,
      `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.05"/></filter>`,
    )
    return `url(#${id})`
  }
  /** Soft drop shadow under a flat-lay. */
  shadow(k = 1) {
    const id = `sh${Math.round(k * 100)}`
    this.def(
      id,
      `<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="${r1(12 * k)}" stdDeviation="${r1(14 * k)}" flood-color="#2b2620" flood-opacity="0.22"/></filter>`,
    )
    return `url(#${id})`
  }
  svg(body, background) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.width}" height="${this.height}" viewBox="0 0 ${this.width} ${this.height}"><defs>${[...this.defs.values()].join('')}</defs>${background ?? ''}${body}</svg>`
  }
}
