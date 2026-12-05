import { palette, shade } from './color.mjs'
import { add, g, lerp, mx, path, pt, r1, sub, unit } from './svg.mjs'
import { texture } from './textures.mjs'

/*
 * Tops and outerwear, front and back, drawn from landmarks so one drawing works laid flat and
 * worn on a figure. Every size is multiplied by `k` (1 on an 800px flat-lay).
 *
 * Landmarks (viewer's left side; the right is mirrored across cx):
 *   cx, k, neckY, neckHalf, shoulderY, shoulderHalf, armpitY, bodyHalf, hemY, hemHalf,
 *   sleeveDir (unit vector along the sleeve), sleeveLength, sleeveWidth
 */

const FIT = { slim: 0.93, regular: 1, relaxed: 1.07, oversized: 1.15 }
const LENGTH = { boxy: 760, tee: 790, tank: 790, shirt: 830, outer: 850, blazer: 860, parka: 900 }

/** Landmarks for an 800×1000 flat-lay. */
export function flatTopLandmarks(spec, cx = 400) {
  const f = FIT[spec.fit] ?? 1
  const outer = spec.layer === 'outer'
  const drop = spec.fit === 'oversized'
  const long = spec.sleeve === 'long'
  return {
    cx,
    k: 1,
    neckY: outer ? 185 : 190,
    neckHalf: outer ? 64 : 58,
    shoulderY: 214 + (drop ? 14 : 0),
    shoulderHalf: 168 * f + (drop ? 22 : 0) + (outer ? 8 : 0),
    armpitY: 380 + (f - 1) * 140 + (drop ? 30 : 0),
    bodyHalf: 156 * f + (outer ? 10 : 0),
    hemY: LENGTH[spec.length] ?? 800,
    hemHalf: (156 * f + (outer ? 10 : 0)) * (spec.length === 'parka' ? 1.06 : 1),
    sleeveDir: long ? unit([-0.36, 0.93]) : unit([-0.64, 0.77]),
    sleeveLength: long ? 560 : 170 * f,
    sleeveWidth: long ? 92 : 128 * f,
  }
}

/** Landmarks on a figure (see figure.mjs for the body). */
export function wornTopLandmarks(body, spec) {
  const { u, cx, top } = body
  const ease = { slim: 1.04, regular: 1.1, relaxed: 1.17, oversized: 1.24 }[spec.fit] ?? 1.1
  const outer = spec.layer === 'outer'
  const drop = spec.fit === 'oversized'
  const long = spec.sleeve === 'long'
  const e = ease * (outer ? 1.07 : 1)
  const shoulder = [
    cx - body.shoulderHalf * (outer ? 1.05 : 0.98) - (drop ? 0.12 * u : 0),
    body.shoulderY - 0.02 * u + (drop ? 0.1 * u : 0),
  ]
  const wrist = body.wrist
  const dir = unit(sub(wrist, body.shoulderJoint))
  const armLength = Math.hypot(...sub(wrist, shoulder))
  const hems = {
    boxy: 4.0,
    tee: 4.25,
    tank: 4.15,
    shirt: 4.45,
    outer: 4.6,
    blazer: 4.7,
    parka: 5.1,
  }
  return {
    cx,
    k: (0.22 * u) / 58,
    neckY: body.neckY - (outer ? 0.02 * u : 0),
    neckHalf: 0.22 * u * (outer ? 1.12 : 1),
    shoulderY: shoulder[1],
    shoulderHalf: cx - shoulder[0],
    armpitY: body.armpitY + (drop ? 0.22 * u : 0) + (outer ? 0.05 * u : 0),
    bodyHalf: body.chestHalf * e,
    hemY: top + (hems[spec.length] ?? 4.3) * u,
    hemHalf:
      Math.max(body.hipHalf * 1.05, body.chestHalf * e * 0.98) *
      (spec.length === 'parka' ? 1.06 : 1),
    sleeveDir: dir,
    sleeveLength: long ? armLength + 0.04 * u : (drop ? 1.05 : 0.8) * u,
    sleeveWidth: long ? 0.3 * u * (outer ? 1.25 : 1.05) : 0.4 * u * ease,
  }
}

/** Geometry shared by the drawing: key points, the body path and the sleeve paths. */
function geometry(L, spec, view) {
  const { cx, k } = L
  const m = (p) => mx(cx, p)
  const NL = [cx - L.neckHalf, L.neckY]
  const S = [cx - L.shoulderHalf, L.shoulderY]
  const A = [cx - L.bodyHalf, L.armpitY]
  const H = [cx - L.hemHalf, L.hemY]
  const tank = spec.sleeve === 'none'
  const depth =
    view === 'back'
      ? 10 * k
      : tank
        ? 120 * k
        : spec.neck === 'crew' || spec.neck === 'round'
          ? 36 * k
          : 28 * k
  const tail = spec.hem === 'tail'

  // Armhole: a curve from the shoulder down to the armpit.
  const armCtl = tank ? [S[0] - 6 * k, A[1] - 40 * k] : [S[0] + 14 * k, (S[1] + A[1]) / 2]
  const strap = tank ? [cx - L.neckHalf - 34 * k, L.shoulderY - 6 * k] : S
  const hemLeft = tail ? [H[0], H[1] - 34 * k] : H
  const hem = tail
    ? `L ${pt(hemLeft)} C ${pt([H[0] + 4 * k, H[1] + 10 * k])} ${pt([cx - 70 * k, H[1] + 30 * k])} ${pt([cx, H[1] + 30 * k])} C ${pt([cx + 70 * k, H[1] + 30 * k])} ${pt([m(H)[0] - 4 * k, H[1] + 10 * k])} ${pt(m(hemLeft))}`
    : `L ${pt(H)} L ${pt(m(H))}`
  const body =
    `M ${pt(NL)} L ${pt(strap)} Q ${pt(tank ? [strap[0] - 30 * k, A[1] - 60 * k] : armCtl)} ${pt(A)} ` +
    `Q ${pt([A[0] - 6 * k, (A[1] + H[1]) / 2])} ${pt(hemLeft)} ${hem} ` +
    `Q ${pt(m([A[0] - 6 * k, (A[1] + H[1]) / 2]))} ${pt(m(A))} Q ${pt(m(tank ? [strap[0] - 30 * k, A[1] - 60 * k] : armCtl))} ${pt(m(strap))} L ${pt(m(NL))} ` +
    `Q ${pt([cx, L.neckY + depth * 2])} ${pt(NL)} Z`

  let sleeves = []
  let cuff = null
  if (!tank) {
    const d = L.sleeveDir
    const perp = [d[1], -d[0]]
    const O = add(S, d, L.sleeveLength)
    const I = add(O, perp, L.sleeveWidth)
    const left = `M ${pt(S)} L ${pt(O)} L ${pt(I)} Q ${pt(lerp(I, A, 0.5))} ${pt(A)} Q ${pt(armCtl)} ${pt(S)} Z`
    const right = `M ${pt(m(S))} L ${pt(m(O))} L ${pt(m(I))} Q ${pt(m(lerp(I, A, 0.5)))} ${pt(m(A))} Q ${pt(m(armCtl))} ${pt(m(S))} Z`
    sleeves = [left, right]
    cuff = { O, I, d }
  }
  return { cx, k, m, NL, S, A, H, body, sleeves, cuff, depth, armCtl, tank, strap, tail }
}

const btn = (c, r, fill, stroke) =>
  `<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="${r1(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${r1(r * 0.18)}"/>` +
  `<circle cx="${r1(c[0] - r * 0.28)}" cy="${r1(c[1])}" r="${r1(r * 0.13)}" fill="${stroke}"/><circle cx="${r1(c[0] + r * 0.28)}" cy="${r1(c[1])}" r="${r1(r * 0.13)}" fill="${stroke}"/>`

function buttonColours(pal, spec) {
  if (spec.buttons === 'horn') return ['#3B2A20', '#22170F']
  if (spec.buttons === 'snap') return ['#A9A7A1', '#6E6C67']
  return pal.light ? ['#F3F0E8', pal.seam] : [pal.band, pal.stitch]
}

/**
 * Draws a top. `opts.view` is 'front' or 'back'; `opts.worn` changes what shows through
 * openings (skin, or the layer under it, instead of the garment's inside).
 * Returns { behind, main }: `behind` (a hood) goes under the body and head.
 */
export function drawTop(ctx, L, spec, colour, opts = {}) {
  const view = opts.view ?? 'front'
  const worn = opts.worn ?? false
  const pal = palette(colour)
  const G = geometry(L, spec, view)
  const { cx, k, m, NL, S, A, H } = G
  const front = view === 'front'
  const stroke = (d, c, w, extra = {}) =>
    path(d, {
      fill: 'none',
      stroke: c,
      'stroke-width': w * k,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      ...extra,
    })
  const stitch = (d, w = 1.6) =>
    stroke(d, pal.stitch, w, {
      'stroke-dasharray': `${r1(5 * k)} ${r1(4 * k)}`,
      'stroke-opacity': 0.9,
    })
  const silhouette = G.body + ' ' + G.sleeves.join(' ')
  const clip = ctx.clip(`<path d="${silhouette}"/>`)
  const tex = texture(ctx, spec.texture, pal, k)
  const out = []
  let behind = ''

  // Hood lying behind the neck (front) or down the back.
  if (spec.neck === 'hood') {
    if (front) {
      const hood = `M ${pt([cx - L.neckHalf - 40 * k, L.neckY + 24 * k])} C ${pt([cx - L.neckHalf - 58 * k, L.neckY - 80 * k])} ${pt([cx - 46 * k, L.neckY - 128 * k])} ${pt([cx, L.neckY - 128 * k])} C ${pt([cx + 46 * k, L.neckY - 128 * k])} ${pt([cx + L.neckHalf + 58 * k, L.neckY - 80 * k])} ${pt([cx + L.neckHalf + 40 * k, L.neckY + 24 * k])} Z`
      const inside = `M ${pt([cx - L.neckHalf - 14 * k, L.neckY + 10 * k])} C ${pt([cx - L.neckHalf - 26 * k, L.neckY - 60 * k])} ${pt([cx - 34 * k, L.neckY - 102 * k])} ${pt([cx, L.neckY - 102 * k])} C ${pt([cx + 34 * k, L.neckY - 102 * k])} ${pt([cx + L.neckHalf + 26 * k, L.neckY - 60 * k])} ${pt([cx + L.neckHalf + 14 * k, L.neckY + 10 * k])} Z`
      behind =
        path(hood, { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.5 * k }) +
        path(inside, { fill: pal.inner })
    }
  }

  // Shadow under a flat-lay.
  if (!worn) out.push(g(path(silhouette, { fill: colour }), { filter: ctx.shadow(k) }))
  out.push(path(G.body, { fill: colour }))
  out.push(...G.sleeves.map((d) => path(d, { fill: colour })))

  // Inside the silhouette: texture, light, folds, grain.
  const span = { x: cx - 600 * k, y: L.neckY - 200 * k, w: 1200 * k, h: 1400 * k }
  const rect = (fill, extra = {}) =>
    `<rect x="${r1(span.x)}" y="${r1(span.y)}" width="${r1(span.w)}" height="${r1(span.h)}" fill="${fill}" ${Object.entries(
      extra,
    )
      .map(([a, v]) => `${a}="${v}"`)
      .join(' ')}/>`
  const litId = ctx.def(
    `lit${Math.round(L.neckY)}${Math.round(L.hemY)}`,
    `<linearGradient id="lit${Math.round(L.neckY)}${Math.round(L.hemY)}" gradientUnits="userSpaceOnUse" x1="${r1(cx - 200 * k)}" y1="${r1(L.neckY)}" x2="${r1(cx + 120 * k)}" y2="${r1(L.hemY)}"><stop offset="0" stop-color="#fff" stop-opacity="0.13"/><stop offset="0.5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.12"/></linearGradient>`,
  )
  const inner = []
  if (tex) inner.push(rect(tex))
  if (spec.texture === 'nylon') {
    inner.push(
      stroke(
        `M ${pt([cx - 150 * k, L.neckY + 80 * k])} Q ${pt([cx - 60 * k, (L.neckY + L.hemY) / 2])} ${pt([cx - 120 * k, L.hemY])}`,
        '#fff',
        40,
        { 'stroke-opacity': 0.12, filter: ctx.blur(14 * k) },
      ),
    )
  }
  inner.push(rect(`url(#${litId})`))
  inner.push(...G.sleeves.map((d) => path(d, { fill: '#000', 'fill-opacity': 0.05 })))
  // Folds.
  const fold = (d, c, o, w) => stroke(d, c, w, { 'stroke-opacity': o, filter: ctx.blur(6 * k) })
  for (const s of [1, -1]) {
    const P = (p) => (s === 1 ? p : m(p))
    inner.push(
      fold(
        `M ${pt(P([A[0] + 12 * k, A[1] + 26 * k]))} Q ${pt(P([A[0] + 64 * k, A[1] + 96 * k]))} ${pt(P([A[0] + 46 * k, A[1] + 210 * k]))}`,
        '#000',
        0.055,
        14,
      ),
    )
    if (G.cuff) {
      const { O, I } = G.cuff
      inner.push(
        fold(
          `M ${pt(P(lerp(S, A, 0.4)))} Q ${pt(P(lerp(lerp(O, I, 0.5), A, 0.45)))} ${pt(P(lerp(O, I, 0.35)))}`,
          '#fff',
          0.1,
          12,
        ),
      )
    }
  }
  inner.push(
    fold(
      `M ${pt([cx - 120 * k, H[1] - 64 * k])} L ${pt([cx - 20 * k, H[1] - 96 * k])}`,
      '#000',
      0.05,
      14,
    ),
  )
  inner.push(
    fold(
      `M ${pt([cx + 30 * k, H[1] - 40 * k])} L ${pt([cx + 110 * k, H[1] - 80 * k])}`,
      '#fff',
      0.08,
      12,
    ),
  )
  inner.push(
    `<ellipse cx="${r1(cx - 56 * k)}" cy="${r1(L.neckY + 190 * k)}" rx="${r1(90 * k)}" ry="${r1(150 * k)}" fill="#fff" fill-opacity="0.07" filter="${ctx.blur(30 * k)}"/>`,
  )
  inner.push(
    rect('#000', {
      filter: ctx.grain(worn ? 1.4 : 0.85),
      opacity: spec.texture === 'wool' || spec.texture === 'suede' ? 0.16 : 0.1,
    }),
  )

  // Bands inside the clip (hem rib, cuffs).
  if (spec.hemBand) {
    const hb = 40 * k
    inner.push(
      `<rect x="${r1(cx - L.hemHalf - 20 * k)}" y="${r1(L.hemY - hb)}" width="${r1(2 * L.hemHalf + 40 * k)}" height="${r1(hb + 2)}" fill="${pal.band}"/>`,
    )
    const rib = texture(ctx, 'rib', pal, k)
    inner.push(
      `<rect x="${r1(cx - L.hemHalf - 20 * k)}" y="${r1(L.hemY - hb)}" width="${r1(2 * L.hemHalf + 40 * k)}" height="${r1(hb + 2)}" fill="${rib}"/>`,
    )
    inner.push(
      stroke(
        `M ${pt([cx - L.hemHalf, L.hemY - hb])} L ${pt([cx + L.hemHalf, L.hemY - hb])}`,
        pal.seam,
        1.4,
      ),
    )
  }
  if (spec.binding) {
    inner.push(
      stroke(
        `M ${pt([cx - L.hemHalf - 10 * k, L.hemY - 7 * k])} L ${pt([cx + L.hemHalf + 10 * k, L.hemY - 7 * k])}`,
        pal.inner,
        14,
      ),
    )
  }
  if (G.cuff && spec.cuffs) {
    const { O, I, d } = G.cuff
    const cw = (spec.cuffs === 'shirt' ? 48 : 40) * k
    for (const s of [1, -1]) {
      const P = (p) => (s === 1 ? p : m(p))
      const band = `M ${pt(P(O))} L ${pt(P(I))} L ${pt(P(add(I, d, -cw)))} L ${pt(P(add(O, d, -cw)))} Z`
      inner.push(path(band, { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.4 * k }))
      if (spec.cuffs === 'rib' || spec.binding)
        inner.push(path(band, { fill: spec.binding ? pal.inner : texture(ctx, 'rib', pal, k) }))
      if (spec.cuffs === 'shirt' && front) {
        const b = P(lerp(add(O, d, -cw / 2), add(I, d, -cw / 2), 0.3))
        const [bf, bs] = buttonColours(pal, spec)
        inner.push(btn(b, 5.5 * k, bf, bs))
      }
    }
  }
  out.push(g(inner.join(''), { 'clip-path': clip }))

  // Seams.
  out.push(stroke(silhouette, pal.seam, 1.4, { 'stroke-opacity': 0.55 }))
  if (!G.tank) {
    for (const s of [1, -1]) {
      const P = (p) => (s === 1 ? p : m(p))
      out.push(stroke(`M ${pt(P(S))} Q ${pt(P(G.armCtl))} ${pt(P(A))}`, pal.seam, 1.6))
      out.push(stroke(`M ${pt(P(NL))} L ${pt(P(S))}`, pal.seam, 1.2, { 'stroke-opacity': 0.6 }))
      if (G.cuff && !spec.cuffs) {
        const { O, I, d } = G.cuff
        out.push(stitch(`M ${pt(P(add(O, d, -15 * k)))} L ${pt(P(add(I, d, -15 * k)))}`))
      }
    }
  } else {
    // Tank: bound neck and armholes.
    for (const s of [1, -1]) {
      const P = (p) => (s === 1 ? p : m(p))
      out.push(
        stroke(
          `M ${pt(P(G.strap))} Q ${pt(P([G.strap[0] - 30 * k, A[1] - 60 * k]))} ${pt(P(A))}`,
          pal.band,
          9,
        ),
      )
      out.push(
        stroke(
          `M ${pt(P(G.strap))} Q ${pt(P([G.strap[0] - 30 * k, A[1] - 60 * k]))} ${pt(P(A))}`,
          pal.seam,
          1.2,
        ),
      )
    }
  }
  if (!spec.hemBand && !G.tail && !spec.binding) {
    out.push(
      stitch(`M ${pt([H[0] + 6 * k, H[1] - 16 * k])} L ${pt([m(H)[0] - 6 * k, H[1] - 16 * k])}`),
    )
  }

  // Neck and front features.
  out.push(neckline(ctx, G, L, spec, pal, { front, worn, stroke, stitch, under: opts.under }))
  if (front) out.push(frontFeatures(ctx, G, L, spec, pal, { stroke, stitch }))
  else out.push(backFeatures(ctx, G, L, spec, pal, { stroke, stitch }))

  return { behind, main: out.join('') }
}

function neckline(ctx, G, L, spec, pal, { front, worn, stroke, stitch, under }) {
  const { cx, k, m, NL } = G
  const ny = L.neckY
  const nh = L.neckHalf
  const o = []
  const curve = (dy, d = G.depth) =>
    `M ${pt([NL[0] + 2 * k, NL[1] + dy])} Q ${pt([cx, ny + d * 2 + dy])} ${pt([m(NL)[0] - 2 * k, NL[1] + dy])}`
  const openFill = worn ? (under ?? pal.inner) : pal.inner

  if (spec.neck === 'crew' || spec.neck === 'round' || spec.neck === 'tank') {
    if (front && !worn) {
      // The inside of the back neck, and the label.
      o.push(
        path(
          `M ${pt(NL)} Q ${pt([cx, ny + 16 * k])} ${pt(m(NL))} Q ${pt([cx, ny + G.depth * 2])} ${pt(NL)} Z`,
          { fill: pal.inner },
        ),
      )
      o.push(
        `<rect x="${r1(cx - 15 * k)}" y="${r1(ny + 9 * k)}" width="${r1(30 * k)}" height="${r1(13 * k)}" rx="${r1(1.5 * k)}" fill="#F1EDE4"/>`,
      )
      o.push(
        `<text x="${r1(cx)}" y="${r1(ny + 18.6 * k)}" font-family="Arial, sans-serif" font-size="${r1(5 * k)}" font-weight="700" letter-spacing="${r1(0.5 * k)}" text-anchor="middle" fill="#141312">HUE&amp;CO</text>`,
      )
    }
    const w = spec.neck === 'tank' ? 9 : 15
    o.push(stroke(curve(w * 0.45 * k), spec.binding ? pal.inner : pal.band, w))
    o.push(stroke(curve(w * k), pal.seam, 1.3))
    if (spec.neck !== 'tank')
      o.push(
        stroke(curve(w * 0.45 * k), texture(ctx, 'rib', pal, k) ?? pal.band, w, {
          'stroke-opacity': 0.8,
        }),
      )
    return o.join('')
  }

  if (!front) {
    // Collar band seen from behind.
    if (spec.neck === 'hood') {
      const hood = `M ${pt([cx - nh - 34 * k, ny])} C ${pt([cx - 150 * k, ny + 110 * k])} ${pt([cx - 60 * k, ny + 250 * k])} ${pt([cx, ny + 262 * k])} C ${pt([cx + 60 * k, ny + 250 * k])} ${pt([cx + 150 * k, ny + 110 * k])} ${pt([cx + nh + 34 * k, ny])} Z`
      o.push(path(hood, { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.6 * k }))
      o.push(stroke(`M ${pt([cx, ny + 6 * k])} L ${pt([cx, ny + 258 * k])}`, pal.seam, 1.4))
      o.push(
        stroke(
          `M ${pt([cx - 120 * k, ny + 120 * k])} Q ${pt([cx, ny + 160 * k])} ${pt([cx + 120 * k, ny + 120 * k])}`,
          '#000',
          18,
          { 'stroke-opacity': 0.06, filter: ctx.blur(8 * k) },
        ),
      )
      return o.join('')
    }
    const band = `M ${pt([cx - nh - 8 * k, ny + 2 * k])} Q ${pt([cx, ny - 14 * k])} ${pt([cx + nh + 8 * k, ny + 2 * k])} L ${pt([cx + nh + 4 * k, ny + 30 * k])} Q ${pt([cx, ny + 18 * k])} ${pt([cx - nh - 4 * k, ny + 30 * k])} Z`
    o.push(path(band, { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.4 * k }))
    if (spec.neck === 'lapel')
      o.push(
        stitch(
          `M ${pt([cx - nh, ny + 22 * k])} Q ${pt([cx, ny + 12 * k])} ${pt([cx + nh, ny + 22 * k])}`,
        ),
      )
    return o.join('')
  }

  const sym = (draw) => draw((p) => p) + draw(m)
  const wing = (P, d) =>
    path(d(P), {
      fill: pal.band,
      stroke: pal.seam,
      'stroke-width': 1.5 * k,
      'stroke-linejoin': 'round',
    })

  if (spec.neck === 'polo' || spec.neck === 'shirt') {
    const polo = spec.neck === 'polo'
    const meet = polo ? 58 : 36
    // What shows above the top button.
    o.push(
      path(
        `M ${pt([cx - nh + 6 * k, ny + 2 * k])} L ${pt([cx - 8 * k, ny + meet * k])} L ${pt([cx + 8 * k, ny + meet * k])} L ${pt([cx + nh - 6 * k, ny + 2 * k])} Q ${pt([cx, ny + 30 * k])} ${pt([cx - nh + 6 * k, ny + 2 * k])} Z`,
        { fill: openFill },
      ),
    )
    if (!worn)
      o.push(
        path(
          `M ${pt([cx - nh - 8 * k, ny - 4 * k])} Q ${pt([cx, ny - 22 * k])} ${pt([cx + nh + 8 * k, ny - 4 * k])} L ${pt([cx + nh, ny + 8 * k])} Q ${pt([cx, ny - 6 * k])} ${pt([cx - nh, ny + 8 * k])} Z`,
          { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.2 * k },
        ),
      )
    const pts = polo
      ? (P) =>
          `M ${pt(P([cx - nh - 6 * k, ny - 6 * k]))} C ${pt(P([cx - nh - 26 * k, ny + 30 * k]))} ${pt(P([cx - 70 * k, ny + 70 * k]))} ${pt(P([cx - 76 * k, ny + 94 * k]))} L ${pt(P([cx - 6 * k, ny + 60 * k]))} C ${pt(P([cx - 26 * k, ny + 40 * k]))} ${pt(P([cx - nh + 4 * k, ny + 18 * k]))} ${pt(P([cx - nh + 6 * k, ny + 2 * k]))} Z`
      : (P) =>
          `M ${pt(P([cx - nh - 4 * k, ny - 10 * k]))} C ${pt(P([cx - nh - 20 * k, ny + 30 * k]))} ${pt(P([cx - 62 * k, ny + 82 * k]))} ${pt(P([cx - 68 * k, ny + 110 * k]))} L ${pt(P([cx - 3 * k, ny + 38 * k]))} C ${pt(P([cx - 20 * k, ny + 22 * k]))} ${pt(P([cx - nh + 6 * k, ny + 4 * k]))} ${pt(P([cx - nh + 8 * k, ny - 4 * k]))} Z`
    o.push(sym((P) => wing(P, pts)))
    if (spec.texture === 'pique' || spec.texture === 'knit' || spec.texture === 'merino') {
      const rib = texture(ctx, 'rib', pal, k)
      o.push(sym((P) => path(pts(P), { fill: rib, 'fill-opacity': 0.7 })))
    }
    if (spec.tipping) {
      o.push(
        sym((P) =>
          stroke(
            `M ${pt(P([cx - nh - 12 * k, ny + 4 * k]))} C ${pt(P([cx - nh - 28 * k, ny + 36 * k]))} ${pt(P([cx - 64 * k, ny + 70 * k]))} ${pt(P([cx - 70 * k, ny + 86 * k]))}`,
            spec.tipping,
            2.4,
          ),
        ),
      )
    } else {
      o.push(
        sym((P) =>
          stitch(
            `M ${pt(P([cx - nh - 12 * k, ny + 4 * k]))} C ${pt(P([cx - nh - 28 * k, ny + 36 * k]))} ${pt(P([cx - 64 * k, ny + 72 * k]))} ${pt(P([cx - 70 * k, ny + 92 * k]))}`,
            1.3,
          ),
        ),
      )
    }
    if (spec.buttonDown) {
      const [bf, bs] = buttonColours(pal, spec)
      o.push(sym((P) => btn(P([cx - 58 * k, ny + 94 * k]), 3.6 * k, bf, bs)))
    }
    return o.join('')
  }

  if (spec.neck === 'camp') {
    const vy = spec.placket === 'short' ? 170 : 190
    o.push(
      path(
        `M ${pt([cx - nh + 6 * k, ny + 4 * k])} Q ${pt([cx - 24 * k, ny + 90 * k])} ${pt([cx, ny + vy * k])} Q ${pt([cx + 24 * k, ny + 90 * k])} ${pt([cx + nh - 6 * k, ny + 4 * k])} Q ${pt([cx, ny + 26 * k])} ${pt([cx - nh + 6 * k, ny + 4 * k])} Z`,
        { fill: openFill },
      ),
    )
    const pts = (P) =>
      `M ${pt(P([cx - nh - 4 * k, ny - 8 * k]))} C ${pt(P([cx - nh - 34 * k, ny + 30 * k]))} ${pt(P([cx - 100 * k, ny + 70 * k]))} ${pt(P([cx - 104 * k, ny + 94 * k]))} L ${pt(P([cx - 62 * k, ny + 112 * k]))} L ${pt(P([cx - 2 * k, ny + vy * k]))} Q ${pt(P([cx - 26 * k, ny + 90 * k]))} ${pt(P([cx - nh + 6 * k, ny + 4 * k]))} Z`
    o.push(sym((P) => wing(P, pts)))
    o.push(
      sym((P) =>
        stroke(
          `M ${pt(P([cx - 104 * k, ny + 94 * k]))} L ${pt(P([cx - 62 * k, ny + 112 * k]))}`,
          '#000',
          6,
          { 'stroke-opacity': 0.08, filter: ctx.blur(3 * k) },
        ),
      ),
    )
    return o.join('')
  }

  if (spec.neck === 'lapel') {
    const vy = ny + 330 * k
    o.push(
      path(
        `M ${pt([cx - nh + 4 * k, ny + 4 * k])} L ${pt([cx - 4 * k, vy])} L ${pt([cx + 4 * k, vy])} L ${pt([cx + nh - 4 * k, ny + 4 * k])} Q ${pt([cx, ny + 30 * k])} ${pt([cx - nh + 4 * k, ny + 4 * k])} Z`,
        { fill: worn ? (under ?? pal.inner) : pal.inner },
      ),
    )
    if (worn && under) {
      // The tee's crew neck inside the V.
      o.push(
        stroke(
          `M ${pt([cx - nh + 10 * k, ny + 8 * k])} Q ${pt([cx, ny + 64 * k])} ${pt([cx + nh - 10 * k, ny + 8 * k])}`,
          shade(under, 0.08),
          12,
        ),
      )
    }
    const pts = (P) =>
      `M ${pt(P([cx - nh - 6 * k, ny - 8 * k]))} L ${pt(P([cx - 92 * k, ny + 92 * k]))} L ${pt(P([cx - 80 * k, ny + 106 * k]))} L ${pt(P([cx - 120 * k, ny + 128 * k]))} C ${pt(P([cx - 112 * k, ny + 200 * k]))} ${pt(P([cx - 40 * k, ny + 290 * k]))} ${pt(P([cx - 4 * k, vy]))} Q ${pt(P([cx - 40 * k, ny + 120 * k]))} ${pt(P([cx - nh + 4 * k, ny + 4 * k]))} Z`
    o.push(sym((P) => wing(P, pts)))
    o.push(
      sym((P) =>
        stitch(
          `M ${pt(P([cx - 112 * k, ny + 134 * k]))} C ${pt(P([cx - 104 * k, ny + 204 * k]))} ${pt(P([cx - 38 * k, ny + 288 * k]))} ${pt(P([cx - 8 * k, vy - 8 * k]))}`,
          1.2,
        ),
      ),
    )
    o.push(
      sym((P) =>
        stroke(
          `M ${pt(P([cx - nh - 2 * k, ny + 2 * k]))} L ${pt(P([cx - 88 * k, ny + 96 * k]))}`,
          pal.seam,
          1.2,
        ),
      ),
    )
    return o.join('')
  }

  if (spec.neck === 'hood') {
    // Stand collar with the zip running through it.
    const band = `M ${pt([cx - nh - 6 * k, ny - 30 * k])} L ${pt([cx - nh - 6 * k, ny + 12 * k])} Q ${pt([cx, ny + 34 * k])} ${pt([cx + nh + 6 * k, ny + 12 * k])} L ${pt([cx + nh + 6 * k, ny - 30 * k])} Q ${pt([cx, ny - 10 * k])} ${pt([cx - nh - 6 * k, ny - 30 * k])} Z`
    o.push(path(band, { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.5 * k }))
    o.push(
      stitch(
        `M ${pt([cx - nh - 2 * k, ny + 4 * k])} Q ${pt([cx, ny + 24 * k])} ${pt([cx + nh + 2 * k, ny + 4 * k])}`,
        1.2,
      ),
    )
    return o.join('')
  }
  return ''
}

function frontFeatures(ctx, G, L, spec, pal, { stroke, stitch }) {
  const { cx, k, m } = G
  const ny = L.neckY
  const o = []
  const [bf, bs] = buttonColours(pal, spec)

  // Placket and buttons.
  if (spec.placket) {
    const startY =
      spec.neck === 'camp'
        ? ny + (spec.placket === 'short' ? 170 : 190) * k
        : spec.neck === 'polo'
          ? ny + 56 * k
          : spec.neck === 'round'
            ? ny + 46 * k
            : ny + 34 * k
    const endY =
      spec.placket === 'short'
        ? ny + 300 * k
        : spec.neck === 'polo'
          ? ny + 180 * k
          : G.tail
            ? L.hemY + 28 * k
            : L.hemY
    const w = (spec.neck === 'polo' ? 16 : 17) * k
    if (spec.placket !== 'zip') {
      o.push(
        path(
          `M ${pt([cx - w, startY])} L ${pt([cx + w, startY])} L ${pt([cx + w, endY])} L ${pt([cx - w, endY])} Z`,
          { fill: pal.band, 'fill-opacity': 0.5 },
        ),
      )
      o.push(
        stroke(
          `M ${pt([cx - w, startY])} L ${pt([cx - w, endY])} M ${pt([cx + w, startY])} L ${pt([cx + w, endY])}`,
          pal.seam,
          1.3,
        ),
      )
      if (spec.neck === 'polo' || spec.placket === 'short')
        o.push(stroke(`M ${pt([cx - w, endY])} L ${pt([cx + w, endY])}`, pal.seam, 1.3))
      const count = spec.buttonCount ?? 6
      const first = spec.neck === 'shirt' ? startY + 8 * k : startY + 22 * k
      const last = endY - (spec.neck === 'polo' || spec.placket === 'short' ? 18 * k : 70 * k)
      for (let i = 0; i < count; i++) {
        const y = count === 1 ? first : first + ((last - first) * i) / (count - 1)
        o.push(btn([cx, y], (spec.buttons === 'snap' ? 7.5 : 6.5) * k, bf, bs))
      }
    }
  }
  if (spec.placket === 'zip') {
    const top = ny - 26 * k
    const bottom = L.hemY - 4 * k
    o.push(stroke(`M ${pt([cx, top])} L ${pt([cx, bottom])}`, pal.inner, 9))
    o.push(
      stroke(`M ${pt([cx, top])} L ${pt([cx, bottom])}`, pal.light ? '#3a3a3a' : '#cfcac0', 6, {
        'stroke-dasharray': `${r1(2 * k)} ${r1(2.4 * k)}`,
        'stroke-opacity': 0.6,
      }),
    )
    o.push(
      `<rect x="${r1(cx - 5 * k)}" y="${r1(ny - 4 * k)}" width="${r1(10 * k)}" height="${r1(26 * k)}" rx="${r1(3 * k)}" fill="#8f8c86"/>`,
    )
    for (const s of [-1, 1]) {
      o.push(
        stroke(
          `M ${pt([cx + s * 120 * k, L.hemY - 6 * k])} L ${pt([cx + s * 128 * k, L.hemY + 46 * k])}`,
          pal.inner,
          3,
        ),
      )
      o.push(
        `<rect x="${r1(cx + s * 128 * k - 7 * k)}" y="${r1(L.hemY + 40 * k)}" width="${r1(14 * k)}" height="${r1(20 * k)}" rx="${r1(5 * k)}" fill="#2b2a28"/>`,
      )
    }
  }

  // Pockets.
  const patch = (x, y, w, h, pointed = false) => {
    const d = pointed
      ? `M ${pt([x, y])} L ${pt([x + w, y])} L ${pt([x + w, y + h * 0.86])} L ${pt([x + w / 2, y + h])} L ${pt([x, y + h * 0.86])} Z`
      : `M ${pt([x, y])} L ${pt([x + w, y])} L ${pt([x + w, y + h])} L ${pt([x, y + h])} Z`
    return (
      path(d, { fill: '#000', 'fill-opacity': 0.03, stroke: pal.seam, 'stroke-width': 1.3 * k }) +
      stitch(`M ${pt([x + 4 * k, y + 12 * k])} L ${pt([x + w - 4 * k, y + 12 * k])}`, 1.2)
    )
  }
  const flap = (x, y, w, h = 30) =>
    path(
      `M ${pt([x - 3 * k, y])} L ${pt([x + w + 3 * k, y])} L ${pt([x + w + 3 * k, y + h * k])} L ${pt([x - 3 * k, y + h * k])} Z`,
      { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.3 * k },
    ) +
    stroke(`M ${pt([x, y + h * k + 4 * k])} L ${pt([x + w, y + h * k + 4 * k])}`, '#000', 5, {
      'stroke-opacity': 0.08,
      filter: ctx.blur(2 * k),
    })
  const px = cx + 42 * k
  const py = ny + (spec.neck === 'lapel' ? 220 : 150) * k
  if (spec.pocket === 'chest') o.push(patch(px, py, 88 * k, 98 * k))
  if (spec.pocket === 'shirt') o.push(patch(px, py + 6 * k, 84 * k, 96 * k, true))
  if (spec.pocket === 'two-flap') {
    for (const x of [cx - 42 * k - 86 * k, px]) {
      o.push(patch(x, py + 6 * k, 86 * k, 100 * k, true))
      o.push(flap(x, py + 2 * k, 86 * k))
      o.push(btn([x + 43 * k, py + 20 * k], 5.5 * k, bf, bs))
    }
  }
  if (spec.pocket === 'chore') {
    o.push(patch(px, py, 92 * k, 104 * k))
    for (const x of [cx - 40 * k - 128 * k, cx + 40 * k])
      o.push(patch(x, L.hemY - 250 * k, 128 * k, 150 * k))
  }
  if (spec.pocket === 'blazer') {
    for (const x of [cx - 52 * k - 104 * k, cx + 52 * k])
      o.push(flap(x, L.hemY - 190 * k, 104 * k, 34))
    o.push(
      path(
        `M ${pt([cx + 54 * k, ny + 238 * k])} L ${pt([cx + 128 * k, ny + 230 * k])} L ${pt([cx + 128 * k, ny + 244 * k])} L ${pt([cx + 54 * k, ny + 252 * k])} Z`,
        { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.2 * k },
      ),
    )
    for (const y of [ny + 350 * k, ny + 440 * k]) o.push(btn([cx, y], 9 * k, '#3B2A20', '#1d140e'))
    o.push(
      stroke(
        `M ${pt([cx + 2 * k, ny + 330 * k])} L ${pt([cx + 2 * k, L.hemY - 90 * k])} Q ${pt([cx - 4 * k, L.hemY - 14 * k])} ${pt([cx - 70 * k, L.hemY])}`,
        pal.seam,
        1.6,
      ),
    )
  }
  if (spec.pocket === 'parka') {
    for (const s of [-1, 1]) {
      const x = s < 0 ? cx - 60 * k - 120 * k : cx + 60 * k
      o.push(flap(x, L.hemY - 270 * k, 120 * k, 36))
      o.push(
        path(
          `M ${pt([x, L.hemY - 230 * k])} L ${pt([x + 120 * k, L.hemY - 230 * k])} L ${pt([x + 120 * k, L.hemY - 110 * k])} L ${pt([x, L.hemY - 110 * k])} Z`,
          { fill: 'none', stroke: pal.seam, 'stroke-width': 1.2 * k, 'stroke-opacity': 0.6 },
        ),
      )
    }
  }
  return o.join('')
}

function backFeatures(ctx, G, L, spec, pal, { stroke, stitch }) {
  const { cx, k, S, m } = G
  const ny = L.neckY
  const o = []
  if (spec.neck === 'shirt' || spec.neck === 'camp' || spec.layer === 'outer') {
    if (spec.neck !== 'hood' && spec.neck !== 'lapel' && spec.neck !== 'round') {
      o.push(
        stroke(
          `M ${pt([S[0] + 16 * k, ny + 96 * k])} Q ${pt([cx, ny + 108 * k])} ${pt([m(S)[0] - 16 * k, ny + 96 * k])}`,
          pal.seam,
          1.5,
        ),
      )
      if (spec.boxPleat)
        o.push(
          stroke(
            `M ${pt([cx - 10 * k, ny + 104 * k])} L ${pt([cx - 12 * k, ny + 200 * k])} M ${pt([cx + 10 * k, ny + 104 * k])} L ${pt([cx + 12 * k, ny + 200 * k])}`,
            pal.seam,
            1.2,
            { 'stroke-opacity': 0.7 },
          ),
        )
    }
  }
  if (spec.neck === 'lapel')
    o.push(stroke(`M ${pt([cx, L.hemY - 170 * k])} L ${pt([cx, L.hemY])}`, pal.seam, 1.6))
  if (spec.neck === 'polo' || spec.neck === 'crew') {
    o.push(
      `<rect x="${r1(cx - 9 * k)}" y="${r1(ny + 24 * k)}" width="${r1(18 * k)}" height="${r1(9 * k)}" fill="${pal.seam}" fill-opacity="0.4"/>`,
    )
  }
  void stitch
  return o.join('')
}
