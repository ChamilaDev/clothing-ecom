/** Small colour helpers for the illustration generator (hex in, hex out). */

export const rgb = (hex) => {
  const v = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16))
}

export const toHex = (c) =>
  `#${c
    .map((v) =>
      Math.round(Math.max(0, Math.min(255, v)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`

/** Mix `a` towards `b`; `t` is the share of `b` (0–1). */
export const mix = (a, b, t) => {
  const A = rgb(a)
  const B = rgb(b)
  return toHex(A.map((v, i) => v * (1 - t) + B[i] * t))
}

export const shade = (c, t) => mix(c, '#000000', t)
export const tint = (c, t) => mix(c, '#ffffff', t)

export const luminance = (c) => {
  const [r, g, b] = rgb(c).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/**
 * Derived tones for one garment colour: seams and stitching that read on it, the darker inside
 * of the garment, and a slightly different tone for bands (collars, cuffs, ribs).
 */
export function palette(base) {
  const L = luminance(base)
  const light = L > 0.35
  const veryDark = L < 0.03
  return {
    base,
    light,
    seam: light ? shade(base, 0.2) : tint(base, veryDark ? 0.2 : 0.16),
    stitch: light ? shade(base, 0.32) : tint(base, veryDark ? 0.3 : 0.26),
    inner: light ? shade(base, 0.2) : shade(base, 0.4),
    band: light ? shade(base, 0.05) : tint(base, veryDark ? 0.07 : 0.05),
    /** Marks of the fabric texture. */
    mark: light ? shade(base, 0.35) : tint(base, veryDark ? 0.22 : 0.18),
    hi: tint(base, 0.35),
  }
}
