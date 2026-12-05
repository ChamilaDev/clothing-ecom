import { r1 } from './svg.mjs'

/**
 * Fabric textures as SVG patterns, tinted from the garment palette and scaled by `k` (1 on a
 * flat-lay, smaller on a figure). Returns a fill url, or null for plain fabrics.
 */
export function texture(ctx, name, pal, k = 1) {
  const body = TEXTURES[name]?.(pal)
  if (!body) return null
  const id = `t-${name}-${pal.base.slice(1)}-${Math.round(k * 100)}`
  const [w, h, inner] = body
  ctx.def(
    id,
    `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="scale(${r1(k * 100) / 100})">${inner}</pattern>`,
  )
  return `url(#${id})`
}

const line = (x1, y1, x2, y2, stroke, o, w = 1) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-opacity="${o}" stroke-width="${w}"/>`

const TEXTURES = {
  rib: (p) => [7, 10, line(1.5, 0, 1.5, 10, p.mark, 0.35, 2)],
  waffle: (p) => [
    13,
    13,
    `<rect x="1" y="1" width="11" height="11" fill="none" stroke="${p.mark}" stroke-opacity="0.38" stroke-width="2"/><rect x="3" y="3" width="7" height="7" fill="${p.hi}" fill-opacity="0.12"/>`,
  ],
  pique: (p) => [7, 7, `<circle cx="3.5" cy="3.5" r="1.3" fill="${p.mark}" fill-opacity="0.35"/>`],
  knit: (p) => [
    8,
    7,
    `<path d="M0 1 L4 5 L8 1" fill="none" stroke="${p.mark}" stroke-opacity="0.3" stroke-width="1.3"/>`,
  ],
  oxford: (p) => [5, 5, line(0, 1, 5, 1, p.mark, 0.14, 1.2) + line(2, 0, 2, 5, p.hi, 0.25, 1.2)],
  linen: (p) => [
    46,
    46,
    line(0, 6, 46, 6, p.mark, 0.14, 1) +
      line(0, 19, 46, 19, p.mark, 0.08, 2) +
      line(0, 33, 46, 33, p.hi, 0.18, 1.4) +
      line(11, 0, 11, 46, p.mark, 0.1, 1) +
      line(29, 0, 29, 46, p.hi, 0.14, 1.6) +
      line(40, 0, 40, 46, p.mark, 0.07, 2.4),
  ],
  check: (p) => [
    120,
    120,
    `<rect x="0" y="34" width="120" height="30" fill="#000" fill-opacity="0.16"/><rect x="34" y="0" width="30" height="120" fill="#000" fill-opacity="0.16"/>` +
      `<rect x="0" y="92" width="120" height="8" fill="#fff" fill-opacity="0.1"/><rect x="92" y="0" width="8" height="120" fill="#fff" fill-opacity="0.1"/>` +
      line(0, 80, 120, 80, '#C9B48A', 0.55, 2) +
      line(80, 0, 80, 120, '#C9B48A', 0.55, 2) +
      line(0, 14, 120, 14, '#000', 0.2, 3) +
      line(14, 0, 14, 120, '#000', 0.2, 3),
  ],
  cord: (p) => [
    9,
    10,
    `<rect x="0" y="0" width="4" height="10" fill="${p.mark}" fill-opacity="0.22"/><rect x="5" y="0" width="2" height="10" fill="${p.hi}" fill-opacity="0.16"/>`,
  ],
  wool: (p) => [
    16,
    12,
    `<path d="M0 0 L8 6 M8 6 L0 12 M8 0 L16 6 M16 6 L8 12" fill="none" stroke="${p.mark}" stroke-opacity="0.14" stroke-width="1.4"/>`,
  ],
  twill: (p) => [
    8,
    8,
    `<path d="M-2 10 L10 -2 M-2 2 L2 -2 M6 10 L10 6" stroke="${p.mark}" stroke-opacity="0.2" stroke-width="1.6"/>`,
  ],
  denim: (p) => [
    7,
    7,
    `<path d="M-1 8 L8 -1 M-1 1 L1 -1 M6 8 L8 6" stroke="${p.mark}" stroke-opacity="0.32" stroke-width="1.6"/><path d="M2 8 L8 2" stroke="${p.hi}" stroke-opacity="0.2" stroke-width="1"/>`,
  ],
  quilt: (p) => [
    76,
    76,
    `<path d="M0 0 L76 76 M76 0 L0 76" stroke="${p.mark}" stroke-opacity="0.55" stroke-width="2.6"/>` +
      `<path d="M38 6 L70 38 L38 70 L6 38 Z" fill="${p.hi}" fill-opacity="0.12"/>` +
      `<path d="M0 3 L73 76 M3 0 L76 73" stroke="${p.hi}" stroke-opacity="0.18" stroke-width="1.4" stroke-dasharray="4 4"/>`,
  ],
  canvas: (p) => [4, 4, line(0, 1, 4, 1, p.mark, 0.18, 1) + line(1, 0, 1, 4, p.mark, 0.14, 1)],
  merino: (p) => [
    6,
    6,
    `<path d="M0 1 L3 4 L6 1" fill="none" stroke="${p.mark}" stroke-opacity="0.18" stroke-width="1"/>`,
  ],
}
