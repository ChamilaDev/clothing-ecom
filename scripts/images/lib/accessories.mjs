import { palette, shade } from './color.mjs'
import { g, path, r1 } from './svg.mjs'
import { texture } from './textures.mjs'

/* Accessories laid flat (800×1000) and their small versions on the figure. */

const stroke = (d, c, w, extra = {}) =>
  path(d, {
    fill: 'none',
    stroke: c,
    'stroke-width': w,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    ...extra,
  })

const label = (x, y, w, h, k = 1, fill = '#F1EDE4', ink = '#141312') =>
  `<rect x="${r1(x - w / 2)}" y="${r1(y - h / 2)}" width="${r1(w)}" height="${r1(h)}" rx="${r1(2 * k)}" fill="${fill}"/>` +
  `<text x="${r1(x)}" y="${r1(y + h * 0.22)}" font-family="Arial, sans-serif" font-size="${r1(h * 0.4)}" font-weight="700" letter-spacing="${r1(h * 0.06)}" text-anchor="middle" fill="${ink}">HUE&amp;CO</text>`

/** Beanie, flat. `view`: front shows the woven label. */
export function beanieFlat(ctx, colour, { view = 'front' } = {}) {
  const pal = palette(colour)
  const crown = 'M 196 600 C 190 330 290 230 400 230 C 510 230 610 330 604 600 Z'
  const cuff =
    'M 180 560 L 620 560 Q 628 560 628 572 L 628 712 Q 628 724 616 724 L 184 724 Q 172 724 172 712 L 172 572 Q 172 560 180 560 Z'
  const rib = texture(ctx, 'rib', pal, 1.4)
  const clipC = ctx.clip(`<path d="${crown}"/>`)
  const clipB = ctx.clip(`<path d="${cuff}"/>`)
  const o = []
  o.push(g(path(crown, { fill: colour }) + path(cuff, { fill: colour }), { filter: ctx.shadow() }))
  o.push(path(crown, { fill: colour }))
  o.push(
    g(
      `<rect x="150" y="200" width="500" height="420" fill="${rib}"/>` +
        `<ellipse cx="330" cy="380" rx="120" ry="150" fill="#fff" fill-opacity="0.12" filter="${ctx.blur(30)}"/>` +
        `<rect x="150" y="200" width="500" height="420" fill="#000" filter="${ctx.grain(0.9)}" opacity="0.1"/>`,
      { 'clip-path': clipC },
    ),
  )
  for (const x of [300, 400, 500])
    o.push(
      stroke(
        `M ${x} 236 C ${x + (x - 400) * 0.1} 400 ${x + (x - 400) * 0.2} 500 ${x + (x - 400) * 0.25} 600`,
        pal.seam,
        1.6,
        { 'stroke-opacity': 0.5 },
      ),
    )
  o.push(path(cuff, { fill: pal.band }))
  o.push(
    g(
      `<rect x="160" y="550" width="480" height="190" fill="${rib}"/>` +
        `<rect x="160" y="550" width="480" height="40" fill="#000" fill-opacity="0.08"/>` +
        `<rect x="160" y="550" width="480" height="190" fill="#000" filter="${ctx.grain(0.9)}" opacity="0.1"/>`,
      { 'clip-path': clipB },
    ),
  )
  o.push(stroke(crown, pal.seam, 1.6, { 'stroke-opacity': 0.5 }))
  o.push(stroke(cuff, pal.seam, 1.6, { 'stroke-opacity': 0.6 }))
  if (view === 'front') o.push(label(400, 642, 84, 30))
  return o.join('')
}

/** Belt, flat: fastened in a loop seen at an angle; the back view shows the tip and holes. */
export function beltFlat(ctx, colour, { view = 'front' } = {}) {
  const pal = palette(colour)
  const metal = colour === '#1A1A1A' ? '#B9B7B1' : '#C2A060'
  const metalDark = colour === '#1A1A1A' ? '#7d7b76' : '#8c6d33'
  const rot = view === 'front' ? 0 : -16
  const o = []
  const ring = `<ellipse cx="400" cy="500" rx="260" ry="150" fill="none" stroke="${colour}" stroke-width="54"/>`
  o.push(g(ring, { filter: ctx.shadow() }))
  o.push(ring)
  o.push(
    `<ellipse cx="400" cy="500" rx="260" ry="150" fill="none" stroke="#fff" stroke-opacity="0.12" stroke-width="10" transform="translate(-6 -16)" filter="${ctx.blur(4)}"/>`,
  )
  for (const d of [-19, 19])
    o.push(
      `<ellipse cx="400" cy="500" rx="${260 + d}" ry="${150 + d}" fill="none" stroke="${pal.stitch}" stroke-width="1.6" stroke-dasharray="6 5"/>`,
    )
  // Buckle at the front, tip passing through it.
  o.push(
    path('M 400 650 L 560 640 Q 600 636 610 620', {
      fill: 'none',
      stroke: shade(colour, 0.08),
      'stroke-width': 54,
    }),
  )
  for (let i = 0; i < 4; i++)
    o.push(
      `<ellipse cx="${470 + i * 34}" cy="${646 - i * 2}" rx="5" ry="6" fill="${shade(colour, 0.5)}"/>`,
    )
  o.push(
    `<rect x="330" y="610" width="84" height="80" rx="12" fill="none" stroke="${metal}" stroke-width="12"/>`,
  )
  o.push(
    `<rect x="330" y="610" width="84" height="80" rx="12" fill="none" stroke="${metalDark}" stroke-width="2"/>`,
  )
  o.push(stroke('M 336 650 L 408 650', metal, 7))
  o.push(
    `<rect x="430" y="618" width="24" height="64" rx="4" fill="${pal.band}" stroke="${pal.seam}" stroke-width="1.4"/>`,
  )
  return g(o.join(''), { transform: `rotate(${rot} 400 500)` })
}

/** Canvas tote, flat. */
export function toteFlat(ctx, colour, { view = 'front' } = {}) {
  const pal = palette(colour)
  const body = 'M 226 400 L 574 400 L 596 870 L 204 870 Z'
  const handle = 'M 312 404 C 312 190 488 190 488 404'
  const o = []
  o.push(stroke(handle, shade(colour, 0.12), 30, { transform: 'translate(14 -6)' }))
  o.push(g(path(body, { fill: colour }), { filter: ctx.shadow() }))
  o.push(path(body, { fill: colour }))
  const clip = ctx.clip(`<path d="${body}"/>`)
  o.push(
    g(
      `<rect x="200" y="390" width="400" height="490" fill="${texture(ctx, 'canvas', pal, 1.2)}"/>` +
        `<rect x="200" y="400" width="400" height="44" fill="${pal.band}"/>` +
        `<ellipse cx="330" cy="560" rx="120" ry="200" fill="#fff" fill-opacity="0.08" filter="${ctx.blur(30)}"/>` +
        `<rect x="200" y="390" width="400" height="490" fill="#000" filter="${ctx.grain(0.9)}" opacity="0.1"/>` +
        stroke('M 270 700 Q 400 740 540 690', '#000', 18, {
          'stroke-opacity': 0.06,
          filter: ctx.blur(8),
        }),
      { 'clip-path': clip },
    ),
  )
  o.push(stroke(body, pal.seam, 1.6, { 'stroke-opacity': 0.6 }))
  o.push(stroke('M 228 438 L 572 438', pal.stitch, 1.6, { 'stroke-dasharray': '6 5' }))
  o.push(stroke(handle, colour, 30))
  o.push(
    stroke(handle, pal.stitch, 1.4, { 'stroke-dasharray': '6 5', transform: 'translate(0 0)' }),
  )
  for (const x of [312, 488])
    o.push(
      `<rect x="${x - 20}" y="404" width="40" height="56" fill="${colour}" stroke="${pal.seam}" stroke-width="1.4"/>`,
      stroke(`M ${x - 14} 414 L ${x + 14} 450 M ${x + 14} 414 L ${x - 14} 450`, pal.stitch, 1.4),
    )
  if (view === 'front')
    o.push(
      label(
        400,
        530,
        110,
        40,
        1,
        pal.light ? '#141312' : '#F1EDE4',
        pal.light ? '#F1EDE4' : '#141312',
      ),
    )
  else
    o.push(
      path('M 262 560 L 538 560 L 544 760 L 256 760 Z', {
        fill: '#000',
        'fill-opacity': 0.03,
        stroke: pal.seam,
        'stroke-width': 1.4,
      }),
    )
  return o.join('')
}
