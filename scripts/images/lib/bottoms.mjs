import { palette } from './color.mjs'
import { g, mx, path, pt, r1 } from './svg.mjs'
import { texture } from './textures.mjs'

/*
 * Trousers, front / back / side. Landmarks (viewer's left; mirrored across cx):
 *   cx, k, waistY, waistHalf, hipY, hipHalf, crotchY, hemY, hemOuter, hemInner
 * (hemOuter / hemInner: distance of the left leg's hem edges from cx).
 */

const WIDTH = {
  wide: { outer: 192, inner: 16, hip: 180 },
  relaxed: { outer: 166, inner: 30, hip: 174 },
  straight: { outer: 150, inner: 40, hip: 170 },
}

export function flatBottomLandmarks(spec, cx = 400) {
  const w = WIDTH[spec.width] ?? WIDTH.relaxed
  return {
    cx,
    k: 1,
    waistY: 130,
    waistHalf: 150,
    hipY: 300,
    hipHalf: w.hip,
    crotchY: 430,
    hemY: 930,
    hemOuter: w.outer,
    hemInner: w.inner,
  }
}

export function wornBottomLandmarks(body, spec) {
  const { u, cx } = body
  const hw = { wide: 0.36, relaxed: 0.27, straight: 0.22 }[spec.width] ?? 0.26
  const waistHalf = body.waistHalf * 1.07
  return {
    cx,
    k: waistHalf / 150,
    waistY: body.waistY,
    waistHalf,
    hipY: body.hipY,
    hipHalf: body.hipHalf * 1.08 + (spec.width === 'wide' ? 0.04 * u : 0),
    crotchY: body.crotchY,
    hemY: body.ankleY - 0.02 * u,
    hemOuter: body.ankleX + hw * u,
    hemInner: Math.max(0.03 * u, body.ankleX - hw * u),
  }
}

export function trousersPath(L) {
  const { cx } = L
  const m = (p) => mx(cx, p)
  const W = [cx - L.waistHalf, L.waistY]
  const Hp = [cx - L.hipHalf, L.hipY]
  const Ho = [cx - L.hemOuter, L.hemY]
  const Hi = [cx - L.hemInner, L.hemY]
  const C = [cx, L.crotchY]
  return {
    W,
    Hp,
    Ho,
    Hi,
    C,
    m,
    d: `M ${pt(W)} Q ${pt([Hp[0] - 2 * L.k, (W[1] + Hp[1]) / 2])} ${pt(Hp)} L ${pt(Ho)} L ${pt(Hi)} L ${pt(C)} L ${pt(m(Hi))} L ${pt(m(Ho))} L ${pt(m(Hp))} Q ${pt(m([Hp[0] - 2 * L.k, (W[1] + Hp[1]) / 2]))} ${pt(m(W))} Z`,
  }
}

export function drawBottom(ctx, L, spec, colour, opts = {}) {
  const view = opts.view ?? 'front'
  const worn = opts.worn ?? false
  const pal = palette(colour)
  const { cx, k } = L
  const T = trousersPath(L)
  const { m } = T
  const front = view === 'front'
  const jeans = spec.style === 'jeans'
  const thread = jeans ? '#C99A45' : pal.stitch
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
    stroke(d, thread, w, {
      'stroke-dasharray': `${r1(5 * k)} ${r1(4 * k)}`,
      'stroke-opacity': 0.95,
    })
  const clip = ctx.clip(`<path d="${T.d}"/>`)
  const tex = texture(ctx, spec.texture, pal, k)
  const o = []
  if (!worn) o.push(g(path(T.d, { fill: colour }), { filter: ctx.shadow(k) }))
  o.push(path(T.d, { fill: colour }))

  const span = `x="${r1(cx - 400 * k)}" y="${r1(L.waistY - 50 * k)}" width="${r1(800 * k)}" height="${r1(1000 * k)}"`
  const litId = `bl${Math.round(L.waistY)}${Math.round(L.hemY)}`
  ctx.def(
    litId,
    `<linearGradient id="${litId}" gradientUnits="userSpaceOnUse" x1="${r1(cx - 200 * k)}" y1="${r1(L.waistY)}" x2="${r1(cx + 100 * k)}" y2="${r1(L.hemY)}"><stop offset="0" stop-color="#fff" stop-opacity="0.1"/><stop offset="0.55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.12"/></linearGradient>`,
  )
  const inner = []
  if (tex) inner.push(`<rect ${span} fill="${tex}"/>`)
  inner.push(`<rect ${span} fill="url(#${litId})"/>`)
  const fold = (d, c, op, w) => stroke(d, c, w, { 'stroke-opacity': op, filter: ctx.blur(6 * k) })
  for (const P of [(p) => p, m]) {
    const knee = L.crotchY + (L.hemY - L.crotchY) * 0.42
    const mid = cx - (L.hemOuter + L.hemInner) / 2
    inner.push(
      fold(
        `M ${pt(P([cx - 10 * k, L.crotchY - 30 * k]))} Q ${pt(P([cx - 50 * k, L.crotchY + 10 * k]))} ${pt(P([cx - 70 * k, L.crotchY + 80 * k]))}`,
        '#000',
        0.1,
        12,
      ),
    )
    inner.push(
      fold(
        `M ${pt(P([mid - 40 * k, knee]))} Q ${pt(P([mid, knee + 20 * k]))} ${pt(P([mid + 40 * k, knee - 6 * k]))}`,
        '#000',
        0.08,
        14,
      ),
    )
    inner.push(
      fold(
        `M ${pt(P([mid - 10 * k, L.hipY + 40 * k]))} L ${pt(P([mid - 4 * k, L.hemY - 40 * k]))}`,
        '#fff',
        spec.crease ? 0.16 : 0.08,
        spec.crease ? 6 : 18,
      ),
    )
    if (jeans)
      inner.push(
        fold(
          `M ${pt(P([mid - 30 * k, L.hipY + 60 * k]))} Q ${pt(P([mid - 10 * k, knee]))} ${pt(P([mid - 18 * k, knee + 120 * k]))}`,
          '#fff',
          0.08,
          30,
        ),
      )
  }
  inner.push(
    `<rect ${span} fill="#000" filter="${ctx.grain(worn ? 1.4 : 0.85)}" opacity="${jeans ? 0.14 : 0.1}"/>`,
  )

  // Waistband.
  const wb = 40 * k
  inner.push(
    `<rect x="${r1(cx - L.waistHalf - 10 * k)}" y="${r1(L.waistY)}" width="${r1(2 * L.waistHalf + 20 * k)}" height="${r1(wb)}" fill="${pal.band}"/>`,
  )
  if (spec.drawstring) {
    for (let x = cx - L.waistHalf + 6 * k; x < cx + L.waistHalf; x += 13 * k) {
      inner.push(
        stroke(
          `M ${pt([x, L.waistY + 4 * k])} L ${pt([x + 2 * k, L.waistY + wb - 4 * k])}`,
          pal.seam,
          2,
          { 'stroke-opacity': 0.5 },
        ),
      )
    }
  }
  // Selvedge turn-ups.
  if (spec.cuff) {
    const ch = 40 * k
    inner.push(
      `<rect x="${r1(cx - L.hemOuter - 30 * k)}" y="${r1(L.hemY - ch)}" width="${r1(2 * L.hemOuter + 60 * k)}" height="${r1(ch)}" fill="${pal.hi}" fill-opacity="0.35"/>`,
    )
    inner.push(
      stroke(
        `M ${pt([cx - L.hemOuter - 30 * k, L.hemY - ch])} L ${pt([cx + L.hemOuter + 30 * k, L.hemY - ch])}`,
        pal.seam,
        1.6,
      ),
    )
    for (const P of [(p) => p, m]) {
      inner.push(
        stroke(
          `M ${pt(P([cx - L.hemOuter + 3 * k, L.hemY - ch]))} L ${pt(P([cx - L.hemOuter + 3 * k, L.hemY]))}`,
          '#F4F1EA',
          4,
        ),
      )
      inner.push(
        stroke(
          `M ${pt(P([cx - L.hemOuter + 8 * k, L.hemY - ch]))} L ${pt(P([cx - L.hemOuter + 8 * k, L.hemY]))}`,
          '#B33A2E',
          2,
        ),
      )
    }
  }
  o.push(g(inner.join(''), { 'clip-path': clip }))
  o.push(stroke(T.d, pal.seam, 1.4, { 'stroke-opacity': 0.55 }))
  o.push(
    stroke(
      `M ${pt([cx - L.waistHalf - 2 * k, L.waistY + wb])} L ${pt([cx + L.waistHalf + 2 * k, L.waistY + wb])}`,
      pal.seam,
      1.4,
    ),
  )
  o.push(
    stitch(
      `M ${pt([cx - L.waistHalf + 2 * k, L.waistY + 6 * k])} L ${pt([cx + L.waistHalf - 2 * k, L.waistY + 6 * k])}`,
      1.2,
    ),
  )
  if (!spec.cuff)
    o.push(
      stitch(
        `M ${pt([cx - L.hemOuter + 4 * k, L.hemY - 16 * k])} L ${pt([cx - L.hemInner - 4 * k, L.hemY - 16 * k])} M ${pt([cx + L.hemInner + 4 * k, L.hemY - 16 * k])} L ${pt([cx + L.hemOuter - 4 * k, L.hemY - 16 * k])}`,
      ),
    )

  // Belt loops.
  if (!spec.drawstring) {
    const loops = front ? [-0.86, -0.42, 0.42, 0.86] : [-0.86, -0.42, 0, 0.42, 0.86]
    for (const f of loops) {
      const x = cx + f * L.waistHalf
      o.push(
        `<rect x="${r1(x - 6 * k)}" y="${r1(L.waistY - 4 * k)}" width="${r1(12 * k)}" height="${r1(wb + 12 * k)}" rx="${r1(2 * k)}" fill="${pal.band}" stroke="${pal.seam}" stroke-width="${r1(1.2 * k)}"/>`,
      )
    }
  }

  if (front) {
    // Fly and closure.
    if (spec.drawstring) {
      for (const s of [-1, 1]) {
        o.push(
          stroke(
            `M ${pt([cx + s * 10 * k, L.waistY + wb / 2])} Q ${pt([cx + s * 22 * k, L.waistY + 90 * k])} ${pt([cx + s * 14 * k, L.waistY + 140 * k])}`,
            pal.light ? '#F4F1EA' : pal.hi,
            5,
          ),
        )
        o.push(
          `<circle cx="${r1(cx + s * 14 * k)}" cy="${r1(L.waistY + 144 * k)}" r="${r1(5 * k)}" fill="${pal.light ? '#F4F1EA' : pal.hi}"/>`,
        )
        o.push(
          `<circle cx="${r1(cx + s * 10 * k)}" cy="${r1(L.waistY + wb / 2)}" r="${r1(4 * k)}" fill="#8f8c86"/>`,
        )
      }
    } else {
      o.push(
        `<circle cx="${r1(cx)}" cy="${r1(L.waistY + wb / 2)}" r="${r1(7 * k)}" fill="${jeans ? '#B68B4C' : pal.band}" stroke="${jeans ? '#7a5a2e' : pal.seam}" stroke-width="${r1(1.4 * k)}"/>`,
      )
      o.push(
        stitch(
          `M ${pt([cx - 30 * k, L.waistY + wb])} L ${pt([cx - 30 * k, L.crotchY - 70 * k])} Q ${pt([cx - 30 * k, L.crotchY - 30 * k])} ${pt([cx, L.crotchY - 24 * k])}`,
        ),
      )
      o.push(stroke(`M ${pt([cx, L.waistY + wb])} L ${pt([cx, L.crotchY])}`, pal.seam, 1.4))
    }
    // Pockets.
    for (const P of [(p) => p, m]) {
      if (jeans) {
        o.push(
          stroke(
            `M ${pt(P([cx - L.waistHalf + 46 * k, L.waistY + wb]))} Q ${pt(P([cx - L.waistHalf + 60 * k, L.waistY + 120 * k]))} ${pt(P([cx - L.hipHalf + 4 * k, L.waistY + 130 * k]))}`,
            pal.seam,
            1.6,
          ),
        )
        o.push(
          stitch(
            `M ${pt(P([cx - L.waistHalf + 54 * k, L.waistY + wb]))} Q ${pt(P([cx - L.waistHalf + 68 * k, L.waistY + 128 * k]))} ${pt(P([cx - L.hipHalf + 6 * k, L.waistY + 140 * k]))}`,
          ),
        )
        o.push(
          `<circle cx="${r1(P([cx - L.waistHalf + 46 * k, 0])[0])}" cy="${r1(L.waistY + wb + 4 * k)}" r="${r1(4 * k)}" fill="#B68B4C"/>`,
        )
      } else {
        o.push(
          stroke(
            `M ${pt(P([cx - L.waistHalf + 40 * k, L.waistY + wb]))} L ${pt(P([cx - L.hipHalf + 8 * k, L.waistY + 170 * k]))}`,
            pal.seam,
            1.6,
          ),
        )
      }
    }
    if (jeans) {
      o.push(
        stroke(
          `M ${pt([cx + L.waistHalf - 96 * k, L.waistY + wb + 8 * k])} L ${pt([cx + L.waistHalf - 50 * k, L.waistY + wb + 8 * k])} L ${pt([cx + L.waistHalf - 50 * k, L.waistY + wb + 60 * k])} L ${pt([cx + L.waistHalf - 96 * k, L.waistY + wb + 60 * k])}`,
          thread,
          1.4,
          { 'stroke-dasharray': `${r1(4 * k)} ${r1(3 * k)}` },
        ),
      )
    }
    if (spec.pleats) {
      for (const P of [(p) => p, m]) {
        for (const dx of [64, 100])
          o.push(
            stroke(
              `M ${pt(P([cx - dx * k, L.waistY + wb]))} L ${pt(P([cx - (dx + 4) * k, L.waistY + 170 * k]))}`,
              pal.seam,
              1.4,
              { 'stroke-opacity': 0.8 },
            ),
          )
      }
    }
  } else {
    // Back: pockets, yoke, patch.
    for (const P of [(p) => p, m]) {
      if (jeans) {
        o.push(
          stroke(
            `M ${pt(P([cx - L.waistHalf - 2 * k, L.waistY + 90 * k]))} L ${pt(P([cx - 4 * k, L.waistY + 120 * k]))}`,
            pal.seam,
            1.6,
          ),
        )
        const x0 = cx - L.waistHalf + 26 * k
        const pocket = `M ${pt(P([x0, L.waistY + 120 * k]))} L ${pt(P([x0 + 110 * k, L.waistY + 124 * k]))} L ${pt(P([x0 + 104 * k, L.waistY + 236 * k]))} L ${pt(P([x0 + 55 * k, L.waistY + 258 * k]))} L ${pt(P([x0 + 4 * k, L.waistY + 236 * k]))} Z`
        o.push(
          path(pocket, {
            fill: '#000',
            'fill-opacity': 0.04,
            stroke: pal.seam,
            'stroke-width': 1.4 * k,
          }),
        )
        o.push(
          stitch(
            `M ${pt(P([x0 + 14 * k, L.waistY + 170 * k]))} Q ${pt(P([x0 + 34 * k, L.waistY + 150 * k]))} ${pt(P([x0 + 55 * k, L.waistY + 176 * k]))} Q ${pt(P([x0 + 76 * k, L.waistY + 150 * k]))} ${pt(P([x0 + 96 * k, L.waistY + 172 * k]))}`,
          ),
        )
      } else {
        const x0 = cx - L.waistHalf + 40 * k
        o.push(
          path(
            `M ${pt(P([x0, L.waistY + 100 * k]))} L ${pt(P([x0 + 96 * k, L.waistY + 100 * k]))} L ${pt(P([x0 + 96 * k, L.waistY + 110 * k]))} L ${pt(P([x0, L.waistY + 110 * k]))} Z`,
            { fill: pal.inner, stroke: pal.seam, 'stroke-width': 1.2 * k },
          ),
        )
        o.push(
          `<circle cx="${r1(P([x0 + 48 * k, 0])[0])}" cy="${r1(L.waistY + 84 * k)}" r="${r1(5.5 * k)}" fill="${pal.band}" stroke="${pal.seam}" stroke-width="${r1(1.2 * k)}"/>`,
        )
        o.push(
          stroke(
            `M ${pt(P([x0 + 48 * k, L.waistY + wb]))} L ${pt(P([x0 + 50 * k, L.waistY + 100 * k]))}`,
            pal.seam,
            1.2,
            { 'stroke-opacity': 0.6 },
          ),
        )
      }
    }
    o.push(stroke(`M ${pt([cx, L.waistY + wb])} L ${pt([cx, L.crotchY])}`, pal.seam, 1.4))
    if (jeans) {
      o.push(
        `<rect x="${r1(cx + L.waistHalf - 110 * k)}" y="${r1(L.waistY + 6 * k)}" width="${r1(64 * k)}" height="${r1(28 * k)}" rx="${r1(2 * k)}" fill="#A9764A" stroke="#7a5230" stroke-width="${r1(1.2 * k)}"/>`,
      )
      o.push(
        `<text x="${r1(cx + L.waistHalf - 78 * k)}" y="${r1(L.waistY + 25 * k)}" font-family="Arial, sans-serif" font-size="${r1(8 * k)}" font-weight="700" letter-spacing="${r1(1 * k)}" text-anchor="middle" fill="#5a3a20">HUE&amp;CO</text>`,
      )
    }
  }
  return o.join('')
}

/** Trousers in profile (the figure faces the viewer's left). */
export function drawBottomSide(ctx, body, spec, colour) {
  const pal = palette(colour)
  const { cx, u } = body
  const w = { wide: 1.3, relaxed: 1.1, straight: 1 }[spec.width] ?? 1.1
  const e = 1.06
  const knee = body.crotchY + (body.ankleY - body.crotchY) * 0.45
  const hemY = body.ankleY - 0.02 * u
  const d =
    `M ${pt([cx - 0.36 * u * e, body.waistY])} Q ${pt([cx - 0.46 * u * e, body.hipY - 0.2 * u])} ${pt([cx - 0.42 * u * e, body.hipY])} ` +
    `L ${pt([cx - 0.3 * u * w, knee])} L ${pt([cx - 0.3 * u * w - 0.06 * u, hemY])} L ${pt([cx + 0.3 * u * w + 0.06 * u, hemY])} L ${pt([cx + 0.3 * u * w, knee])} ` +
    `Q ${pt([cx + 0.5 * u * e, body.hipY])} ${pt([cx + 0.4 * u * e, body.waistY])} Z`
  const tex = texture(ctx, spec.texture, pal, (0.7 * u) / 150)
  const clip = ctx.clip(`<path d="${d}"/>`)
  const k = (0.7 * u) / 150
  const lit = `bs${Math.round(cx)}${Math.round(u)}`
  ctx.def(
    lit,
    `<linearGradient id="${lit}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0.08"/><stop offset="1" stop-color="#000" stop-opacity="0.14"/></linearGradient>`,
  )
  const box = `x="${r1(cx - u)}" y="${r1(body.waistY - 10)}" width="${r1(2 * u)}" height="${r1(hemY - body.waistY + 20)}"`
  return (
    path(d, { fill: colour }) +
    g(
      (tex ? `<rect ${box} fill="${tex}"/>` : '') +
        `<rect ${box} fill="url(#${lit})"/>` +
        `<rect ${box} fill="#000" filter="${ctx.grain(1.4)}" opacity="0.1"/>` +
        `<rect x="${r1(cx - u)}" y="${r1(body.waistY)}" width="${r1(2 * u)}" height="${r1(40 * k)}" fill="${pal.band}"/>` +
        path(`M ${pt([cx + 0.02 * u, body.waistY + 40 * k])} L ${pt([cx + 0.04 * u, hemY])}`, {
          fill: 'none',
          stroke: spec.style === 'jeans' ? '#C99A45' : pal.seam,
          'stroke-width': 1.6 * k,
          'stroke-dasharray': spec.style === 'jeans' ? `${r1(5 * k)} ${r1(4 * k)}` : undefined,
        }) +
        path(
          `M ${pt([cx - 0.3 * u, body.waistY + 40 * k])} Q ${pt([cx - 0.2 * u, body.waistY + 0.5 * u])} ${pt([cx - 0.02 * u, body.waistY + 0.62 * u])}`,
          { fill: 'none', stroke: pal.seam, 'stroke-width': 1.4 * k },
        ),
      { 'clip-path': clip },
    ) +
    path(d, { fill: 'none', stroke: pal.seam, 'stroke-width': 1.3 * k, 'stroke-opacity': 0.5 })
  )
}
