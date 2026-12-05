import { palette, shade, tint } from './color.mjs'
import { g, path, r1 } from './svg.mjs'
import { texture } from './textures.mjs'

/*
 * Shoes. The side profile is drawn in its own box (toe on the left, 540 wide, sole bottom at
 * y = 210, top of a boot shaft at y = -90) and placed with a transform, so the same drawing is
 * used big on product photos and small on the figure.
 */

const SOLE = { sneaker: '#F2EFE8', canvas: '#F1EEE6', derby: '#2B211B', chelsea: '#231C17' }

function soleColour(kind, colour) {
  if (kind === 'derby' && colour === '#D8C8A8') return '#C9B18A'
  return SOLE[kind] ?? '#2B211B'
}

const stroke = (d, c, w, extra = {}) =>
  path(d, {
    fill: 'none',
    stroke: c,
    'stroke-width': w,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    ...extra,
  })

/** One shoe in profile, in local coordinates. `accent` colours the heel tab (sneakers). */
export function shoeSide(ctx, kind, colour, { accent, k = 1 } = {}) {
  const pal = palette(colour)
  const sole = soleColour(kind, colour)
  const flat = kind === 'sneaker' || kind === 'canvas'
  const o = []
  const upper = {
    sneaker:
      'M 18 168 C 12 122 60 104 132 98 C 196 94 240 74 282 42 L 330 26 L 362 34 C 404 50 440 42 474 40 C 508 46 526 84 524 168 Z',
    canvas:
      'M 18 170 C 14 128 62 112 132 106 C 196 102 244 82 286 50 L 330 36 L 360 42 C 404 58 442 52 474 52 C 506 56 522 92 520 170 Z',
    derby:
      'M 18 172 C 14 128 66 112 140 104 C 206 98 250 78 290 52 L 334 40 L 364 46 C 404 60 444 54 476 52 C 508 58 522 96 520 172 Z',
    chelsea:
      'M 18 172 C 14 128 66 112 146 104 C 222 96 268 66 286 -6 L 296 -90 L 470 -90 C 474 -24 520 64 520 172 Z',
  }[kind]
  const soleD = flat
    ? 'M 8 166 Q -2 172 2 190 Q 8 212 40 212 L 506 212 Q 532 212 532 186 L 530 160 Z'
    : 'M 10 170 Q 2 176 6 190 Q 10 204 36 204 L 430 204 L 434 214 L 512 214 L 514 172 Z'
  const clip = ctx.clip(`<path d="${upper}"/>`)
  o.push(path(upper, { fill: colour }))
  const tex = texture(ctx, kind === 'canvas' ? 'canvas' : 'x', pal, 1)
  const inner = []
  if (tex) inner.push(`<rect x="-20" y="-100" width="580" height="320" fill="${tex}"/>`)
  const lg = ctx.def(
    'shoelit',
    `<linearGradient id="shoelit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0.18"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.16"/></linearGradient>`,
  )
  inner.push(`<rect x="-20" y="-100" width="580" height="320" fill="url(#${lg})"/>`)
  if (kind === 'derby')
    inner.push(
      `<rect x="-20" y="-100" width="580" height="320" fill="#000" filter="${ctx.grain(1.1)}" opacity="0.22"/>`,
    )
  else if (kind !== 'chelsea')
    inner.push(
      `<rect x="-20" y="-100" width="580" height="320" fill="#000" filter="${ctx.grain(0.9)}" opacity="0.07"/>`,
    )
  else
    inner.push(
      stroke('M 60 120 C 140 98 220 80 268 30', '#fff', 16, {
        'stroke-opacity': 0.14,
        filter: ctx.blur(6),
      }),
    )
  // Panels.
  if (kind === 'sneaker') {
    inner.push(
      path('M 18 168 C 12 122 60 104 132 98 C 150 110 156 140 150 168 Z', {
        fill: '#000',
        'fill-opacity': 0.04,
        stroke: pal.seam,
        'stroke-width': 1.6,
      }),
    )
    for (let i = 0; i < 6; i++)
      inner.push(
        `<circle cx="${60 + i * 14}" cy="${130 + (i % 2) * 10}" r="2.4" fill="${pal.seam}"/>`,
      )
    inner.push(
      path(
        'M 400 46 C 440 44 470 40 490 44 C 516 60 524 100 524 168 L 452 168 C 440 120 420 80 400 46 Z',
        { fill: accent ?? pal.band, stroke: pal.seam, 'stroke-width': 1.6 },
      ),
    )
    inner.push(
      stroke('M 180 168 C 220 140 300 120 420 130', pal.seam, 1.4, { 'stroke-dasharray': '5 4' }),
    )
  }
  if (kind === 'canvas') {
    inner.push(path('M 18 170 C 14 140 40 128 80 124 L 90 170 Z', { fill: '#F1EEE6' }))
    inner.push(
      stroke('M 30 150 C 120 150 300 158 520 156', pal.seam, 1.2, { 'stroke-dasharray': '4 3' }),
    )
  }
  if (kind === 'derby') {
    inner.push(
      path('M 238 84 C 300 96 330 140 330 172 L 520 172 L 520 120 C 470 100 380 60 300 50 Z', {
        fill: '#000',
        'fill-opacity': 0.05,
        stroke: pal.seam,
        'stroke-width': 1.8,
      }),
    )
  }
  if (kind === 'chelsea') {
    inner.push(
      path('M 330 -90 L 430 -90 C 420 -20 400 40 382 80 C 364 40 344 -20 330 -90 Z', {
        fill: shade(colour, 0.35),
        stroke: pal.seam,
        'stroke-width': 1.4,
      }),
    )
    for (let x = 342; x < 424; x += 9)
      inner.push(
        stroke(`M ${x} -88 L ${382 + (x - 382) * 0.2} 70`, '#000', 1.2, { 'stroke-opacity': 0.25 }),
      )
    inner.push(
      stroke('M 30 172 C 120 160 300 150 520 160', pal.seam, 1.4, { 'stroke-dasharray': '5 4' }),
    )
  }
  o.push(g(inner.join(''), { 'clip-path': clip }))
  o.push(stroke(upper, pal.seam, 1.8, { 'stroke-opacity': 0.7 }))

  // Lacing.
  if (kind !== 'chelsea') {
    const holes =
      kind === 'derby'
        ? [
            [262, 72],
            [282, 64],
            [302, 58],
            [322, 52],
          ]
        : [
            [214, 86],
            [238, 76],
            [262, 66],
            [286, 56],
            [310, 46],
          ]
    const lace = pal.light || kind === 'canvas' ? '#F6F4EF' : tint(colour, 0.15)
    o.push(
      stroke(`M ${holes.map(([x, y]) => `${x} ${y}`).join(' L ')}`, pal.seam, 22, {
        'stroke-opacity': 0.25,
      }),
    )
    holes.forEach(([x, y], i) => {
      if (i < holes.length - 1)
        o.push(
          stroke(`M ${x - 6} ${y + 4} L ${holes[i + 1][0] + 6} ${holes[i + 1][1] - 6}`, lace, 5),
        )
      o.push(
        `<circle cx="${x}" cy="${y}" r="4.2" fill="${kind === 'canvas' ? '#C8C5BE' : shade(colour, 0.45)}"/>`,
      )
    })
    o.push(stroke(`M ${holes.at(-1)[0] + 4} ${holes.at(-1)[1] - 2} q 26 8 20 40`, lace, 4.5))
    o.push(stroke(`M ${holes.at(-1)[0] + 2} ${holes.at(-1)[1]} q 8 12 -6 44`, lace, 4.5))
  } else {
    o.push(path('M 452 -90 L 486 -90 L 482 -60 L 456 -60 Z', { fill: shade(colour, 0.25) }))
  }

  // Sole.
  o.push(
    path(soleD, { fill: sole, stroke: flat ? '#D9D4CA' : shade(sole, 0.3), 'stroke-width': 1.6 }),
  )
  if (flat) {
    o.push(stroke('M 6 182 L 530 182', '#D9D4CA', 1.4))
    if (kind === 'canvas') o.push(stroke('M 4 196 L 530 196', '#1F2A44', 3))
  } else {
    o.push(stroke('M 20 180 L 512 180', tint(sole, 0.2), 1.4, { 'stroke-dasharray': '4 4' }))
  }
  void k
  return o.join('')
}

/** A pair seen from above (product "back" photo). Local box 0…400 × 0…520. */
export function shoeTop(ctx, kind, colour, { accent } = {}) {
  const pal = palette(colour)
  const one = (flip) => {
    const outline =
      'M 100 20 C 150 20 172 70 174 150 C 176 240 168 330 160 420 C 154 480 130 512 96 512 C 60 512 36 484 32 420 C 24 330 22 240 26 150 C 30 70 52 20 100 20 Z'
    const o = []
    o.push(
      path(outline, {
        fill: soleColour(kind, colour),
        transform: 'translate(-6 4) scale(1.05 1.01)',
      }),
    )
    o.push(path(outline, { fill: colour, stroke: pal.seam, 'stroke-width': 1.6 }))
    const clip = ctx.clip(`<path d="${outline}"/>`)
    const inner = [
      `<rect x="0" y="0" width="200" height="520" fill="#000" filter="${ctx.grain(kind === 'derby' ? 1.1 : 0.9)}" opacity="${kind === 'derby' ? 0.22 : 0.07}"/>`,
    ]
    if (kind === 'canvas')
      inner.push(
        `<rect x="0" y="0" width="200" height="520" fill="${texture(ctx, 'canvas', pal, 1)}"/>`,
      )
    inner.push(
      `<ellipse cx="80" cy="140" rx="60" ry="120" fill="#fff" fill-opacity="0.1" filter="${ctx.blur(18)}"/>`,
    )
    o.push(g(inner.join(''), { 'clip-path': clip }))
    // Opening and insole.
    o.push(
      path(
        'M 100 330 C 140 330 150 370 148 420 C 146 470 128 494 100 494 C 72 494 54 470 52 420 C 50 370 60 330 100 330 Z',
        { fill: shade(colour, 0.45) },
      ),
    )
    o.push(
      path(
        'M 100 350 C 132 350 138 380 136 420 C 134 462 120 480 100 480 C 80 480 66 462 64 420 C 62 380 68 350 100 350 Z',
        { fill: '#E8E1D4' },
      ),
    )
    o.push(
      `<text x="100" y="452" font-family="Arial, sans-serif" font-size="10" font-weight="700" letter-spacing="1.2" text-anchor="middle" fill="#8a8274">HUE&amp;CO</text>`,
    )
    if (kind === 'chelsea') {
      for (const x of [40, 160])
        o.push(
          path(`M ${x - 12} 300 L ${x + 12} 300 L ${x + 6} 400 L ${x - 6} 400 Z`, {
            fill: shade(colour, 0.35),
          }),
        )
    } else {
      const lace = pal.light || kind === 'canvas' ? '#F6F4EF' : tint(colour, 0.15)
      o.push(path('M 70 180 L 130 180 L 136 330 L 64 330 Z', { fill: shade(colour, 0.12) }))
      for (let y = 196; y < 320; y += 26) {
        o.push(stroke(`M 62 ${y} L 138 ${y + 14}`, lace, 6))
        o.push(stroke(`M 138 ${y} L 62 ${y + 14}`, lace, 6))
      }
    }
    if (accent)
      o.push(
        path('M 60 480 C 80 506 120 506 140 480 L 136 500 C 120 514 80 514 64 500 Z', {
          fill: accent,
        }),
      )
    return g(o.join(''), {
      transform: flip
        ? 'translate(400 0) scale(-1 1) translate(40 0) rotate(-6 100 260)'
        : 'translate(40 0) rotate(-6 100 260)',
    })
  }
  return one(false) + one(true)
}

/** Small front view on a figure: centred on x, sitting on `ground`. */
export function shoeFront(kind, colour, x, ground, u, { back = false } = {}) {
  const pal = palette(colour)
  const w = 0.2 * u
  const h = kind === 'chelsea' ? 0.46 * u : 0.34 * u
  const sole = soleColour(kind, colour)
  const flat = kind === 'sneaker' || kind === 'canvas'
  const sh = flat ? 0.07 * u : 0.045 * u
  const d = `M ${r1(x - w)} ${r1(ground - sh)} L ${r1(x - w)} ${r1(ground - h * 0.45)} Q ${r1(x - w * 0.95)} ${r1(ground - h)} ${r1(x)} ${r1(ground - h)} Q ${r1(x + w * 0.95)} ${r1(ground - h)} ${r1(x + w)} ${r1(ground - h * 0.45)} L ${r1(x + w)} ${r1(ground - sh)} Z`
  let o = path(d, { fill: colour, stroke: pal.seam, 'stroke-width': 1 })
  o += `<ellipse cx="${r1(x - w * 0.3)}" cy="${r1(ground - h * 0.7)}" rx="${r1(w * 0.4)}" ry="${r1(h * 0.18)}" fill="#fff" fill-opacity="0.18"/>`
  if (!back && kind !== 'chelsea')
    o += `<path d="M ${r1(x - w * 0.35)} ${r1(ground - h * 0.95)} L ${r1(x + w * 0.35)} ${r1(ground - h * 0.95)} L ${r1(x + w * 0.25)} ${r1(ground - h * 0.55)} L ${r1(x - w * 0.25)} ${r1(ground - h * 0.55)} Z" fill="${pal.light || kind === 'canvas' ? '#F6F4EF' : tint(colour, 0.12)}" fill-opacity="0.9"/>`
  o += `<rect x="${r1(x - w * 1.04)}" y="${r1(ground - sh)}" width="${r1(w * 2.08)}" height="${r1(sh)}" rx="${r1(sh / 3)}" fill="${sole}" stroke="${flat ? '#D4CFC5' : shade(sole, 0.3)}" stroke-width="0.8"/>`
  return o
}
