import { drawBottom, drawBottomSide, wornBottomLandmarks } from './bottoms.mjs'
import { palette, shade, tint } from './color.mjs'
import { shoeFront, shoeSide } from './shoes.mjs'
import { add, g, path, pt, r1, sub, unit } from './svg.mjs'
import { texture } from './textures.mjs'
import { drawTop, wornTopLandmarks } from './tops.mjs'

/*
 * Stylised, faceless figures for the demo models (a fashion-illustration look, not people).
 * A figure is 8 heads tall; `u` is one head. Views: front, back, left (profile facing the
 * viewer's left) and right (the left view mirrored).
 */

export const LOOK = {
  kai: { skin: '#C68E6A', hair: '#1E1A18', style: 'crop', build: 1 },
  noor: { skin: '#8D5B3E', hair: '#151110', style: 'curls', build: 0.93 },
  theo: { skin: '#E8C2A0', hair: '#76563A', style: 'part', build: 1.05 },
  ama: { skin: '#5E3B29', hair: '#191514', style: 'buzz', build: 0.99 },
}

/** The outfit every model wears in their own photos. */
export const BASE = {
  top: {
    spec: {
      kind: 'top',
      layer: 'top',
      sleeve: 'short',
      neck: 'crew',
      fit: 'regular',
      length: 'tee',
      texture: 'jersey',
    },
    colour: '#D6D2CA',
  },
  bottom: {
    spec: { kind: 'bottom', width: 'straight', texture: 'twill', crease: false },
    colour: '#3A393C',
  },
  shoes: { kind: 'sneaker', colour: '#F2EFE8' },
}

export function bodyFor(model, { cx, ground, pxPerCm }) {
  const look = LOOK[model.id] ?? LOOK.kai
  const H = model.height * pxPerCm
  const u = H / 8
  const top = ground - H
  const b = look.build
  const shoulderHalf = 0.98 * u * b
  return {
    cx,
    ground,
    top,
    u,
    build: b,
    look,
    headY: top + 0.56 * u,
    neckTop: top + 0.98 * u,
    neckY: top + 1.24 * u,
    neckHalf: 0.22 * u,
    shoulderY: top + 1.52 * u,
    shoulderHalf,
    armpitY: top + 2.2 * u,
    chestHalf: 0.8 * u * b,
    waistY: top + 3.3 * u,
    waistHalf: 0.66 * u * b,
    hipY: top + 3.9 * u,
    hipHalf: 0.75 * u * b,
    crotchY: top + 4.25 * u,
    ankleY: ground - 0.26 * u,
    ankleX: 0.34 * u,
    shoulderJoint: [cx - (shoulderHalf - 0.17 * u), top + 1.68 * u],
    wrist: [cx - (shoulderHalf + 0.34 * u), top + 4.05 * u],
  }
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

/** A tapered limb between two points, as a filled outline with round ends. */
function limb(a, b, wa, wb, fill) {
  const d = unit(sub(b, a))
  const n = [-d[1], d[0]]
  const p1 = add(a, n, wa)
  const p2 = add(b, n, wb)
  const p3 = add(b, n, -wb)
  const p4 = add(a, n, -wa)
  return (
    path(`M ${pt(p1)} L ${pt(p2)} L ${pt(p3)} L ${pt(p4)} Z`, { fill }) +
    `<circle cx="${r1(a[0])}" cy="${r1(a[1])}" r="${r1(wa)}" fill="${fill}"/><circle cx="${r1(b[0])}" cy="${r1(b[1])}" r="${r1(wb)}" fill="${fill}"/>`
  )
}

function skinShade(ctx, B, id) {
  const gid = `sk${id}`
  ctx.def(
    gid,
    `<radialGradient id="${gid}" cx="0.38" cy="0.35" r="0.75"><stop offset="0" stop-color="${tint(B.look.skin, 0.1)}"/><stop offset="1" stop-color="${shade(B.look.skin, 0.12)}"/></radialGradient>`,
  )
  return `url(#${gid})`
}

/* ---------------- heads ---------------- */

function headFront(ctx, B, back) {
  const { cx, u, headY, look } = B
  const skin = look.skin
  const o = []
  // Neck.
  o.push(
    path(
      `M ${pt([cx - 0.16 * u, B.neckTop - 0.1 * u])} L ${pt([cx + 0.16 * u, B.neckTop - 0.1 * u])} L ${pt([cx + 0.2 * u, B.neckY + 0.12 * u])} L ${pt([cx - 0.2 * u, B.neckY + 0.12 * u])} Z`,
      { fill: shade(skin, 0.06) },
    ),
  )
  if (!back)
    o.push(
      `<ellipse cx="${r1(cx)}" cy="${r1(B.neckTop + 0.02 * u)}" rx="${r1(0.17 * u)}" ry="${r1(0.08 * u)}" fill="${shade(skin, 0.3)}" fill-opacity="0.5" filter="${ctx.blur(0.04 * u)}"/>`,
    )
  // Ears.
  for (const s of [-1, 1])
    o.push(
      `<ellipse cx="${r1(cx + s * 0.33 * u)}" cy="${r1(headY + 0.04 * u)}" rx="${r1(0.07 * u)}" ry="${r1(0.12 * u)}" fill="${shade(skin, 0.08)}"/>`,
    )
  // Head: rounded skull tapering to the jaw.
  const d = `M ${pt([cx, headY - 0.48 * u])} C ${pt([cx + 0.22 * u, headY - 0.48 * u])} ${pt([cx + 0.35 * u, headY - 0.3 * u])} ${pt([cx + 0.34 * u, headY - 0.02 * u])} C ${pt([cx + 0.33 * u, headY + 0.26 * u])} ${pt([cx + 0.2 * u, headY + 0.47 * u])} ${pt([cx, headY + 0.49 * u])} C ${pt([cx - 0.2 * u, headY + 0.47 * u])} ${pt([cx - 0.33 * u, headY + 0.26 * u])} ${pt([cx - 0.34 * u, headY - 0.02 * u])} C ${pt([cx - 0.35 * u, headY - 0.3 * u])} ${pt([cx - 0.22 * u, headY - 0.48 * u])} ${pt([cx, headY - 0.48 * u])} Z`
  o.push(path(d, { fill: skinShade(ctx, B, 'f') }))
  if (!back) {
    // A hint of features: soft shadows only.
    o.push(
      `<ellipse cx="${r1(cx)}" cy="${r1(headY + 0.08 * u)}" rx="${r1(0.04 * u)}" ry="${r1(0.1 * u)}" fill="${shade(skin, 0.2)}" fill-opacity="0.35" filter="${ctx.blur(0.03 * u)}"/>`,
    )
    for (const s of [-1, 1])
      o.push(
        `<ellipse cx="${r1(cx + s * 0.13 * u)}" cy="${r1(headY - 0.04 * u)}" rx="${r1(0.08 * u)}" ry="${r1(0.035 * u)}" fill="${shade(skin, 0.25)}" fill-opacity="0.3" filter="${ctx.blur(0.03 * u)}"/>`,
      )
  }
  o.push(hair(ctx, B, back ? 'back' : 'front'))
  return o.join('')
}

function hair(ctx, B, view) {
  const { cx, u, headY, look } = B
  const c = look.hair
  const hi = tint(c, 0.18)
  const y = headY
  if (view === 'side') {
    const caps = {
      crop: `M ${pt([cx - 0.38 * u, y - 0.12 * u])} C ${pt([cx - 0.36 * u, y - 0.5 * u])} ${pt([cx + 0.1 * u, y - 0.62 * u])} ${pt([cx + 0.3 * u, y - 0.42 * u])} C ${pt([cx + 0.44 * u, y - 0.28 * u])} ${pt([cx + 0.44 * u, y + 0.02 * u])} ${pt([cx + 0.36 * u, y + 0.16 * u])} L ${pt([cx + 0.12 * u, y - 0.08 * u])} C ${pt([cx - 0.06 * u, y - 0.26 * u])} ${pt([cx - 0.24 * u, y - 0.28 * u])} ${pt([cx - 0.38 * u, y - 0.12 * u])} Z`,
      buzz: `M ${pt([cx - 0.36 * u, y - 0.2 * u])} C ${pt([cx - 0.3 * u, y - 0.48 * u])} ${pt([cx + 0.12 * u, y - 0.54 * u])} ${pt([cx + 0.3 * u, y - 0.38 * u])} C ${pt([cx + 0.42 * u, y - 0.24 * u])} ${pt([cx + 0.42 * u, y + 0.02 * u])} ${pt([cx + 0.36 * u, y + 0.12 * u])} L ${pt([cx + 0.18 * u, y - 0.12 * u])} C ${pt([cx - 0.04 * u, y - 0.32 * u])} ${pt([cx - 0.22 * u, y - 0.34 * u])} ${pt([cx - 0.36 * u, y - 0.2 * u])} Z`,
      part: `M ${pt([cx - 0.42 * u, y - 0.08 * u])} C ${pt([cx - 0.46 * u, y - 0.5 * u])} ${pt([cx + 0.1 * u, y - 0.66 * u])} ${pt([cx + 0.32 * u, y - 0.44 * u])} C ${pt([cx + 0.46 * u, y - 0.28 * u])} ${pt([cx + 0.46 * u, y + 0.04 * u])} ${pt([cx + 0.38 * u, y + 0.2 * u])} L ${pt([cx + 0.12 * u, y - 0.06 * u])} C ${pt([cx - 0.06 * u, y - 0.24 * u])} ${pt([cx - 0.26 * u, y - 0.2 * u])} ${pt([cx - 0.42 * u, y - 0.08 * u])} Z`,
    }
    if (look.style === 'curls')
      return curls(ctx, B, [cx + 0.04 * u, y - 0.36 * u], 0.36 * u, c, hi, true)
    return (
      path(caps[look.style], { fill: c, opacity: look.style === 'buzz' ? 0.92 : 1 }) +
      stroke(
        `M ${pt([cx - 0.2 * u, y - 0.44 * u])} Q ${pt([cx + 0.1 * u, y - 0.52 * u])} ${pt([cx + 0.28 * u, y - 0.36 * u])}`,
        hi,
        0.04 * u,
        { 'stroke-opacity': 0.5 },
      )
    )
  }
  if (look.style === 'curls') {
    const base =
      view === 'back'
        ? path(
            `M ${pt([cx - 0.36 * u, y + 0.1 * u])} C ${pt([cx - 0.44 * u, y - 0.6 * u])} ${pt([cx + 0.44 * u, y - 0.6 * u])} ${pt([cx + 0.36 * u, y + 0.1 * u])} C ${pt([cx + 0.3 * u, y + 0.34 * u])} ${pt([cx - 0.3 * u, y + 0.34 * u])} ${pt([cx - 0.36 * u, y + 0.1 * u])} Z`,
            { fill: c },
          )
        : ''
    return base + curls(ctx, B, [cx, y - 0.36 * u], 0.36 * u, c, hi, false)
  }
  if (view === 'back') {
    const nape = look.style === 'part' ? 0.36 : 0.3
    return (
      path(
        `M ${pt([cx - 0.37 * u, y + 0.05 * u])} C ${pt([cx - 0.42 * u, y - 0.68 * u])} ${pt([cx + 0.42 * u, y - 0.68 * u])} ${pt([cx + 0.37 * u, y + 0.05 * u])} C ${pt([cx + 0.33 * u, y + nape * u])} ${pt([cx - 0.33 * u, y + nape * u])} ${pt([cx - 0.37 * u, y + 0.05 * u])} Z`,
        { fill: c, opacity: look.style === 'buzz' ? 0.9 : 1 },
      ) +
      stroke(
        `M ${pt([cx - 0.2 * u, y - 0.3 * u])} Q ${pt([cx, y - 0.4 * u])} ${pt([cx + 0.18 * u, y - 0.3 * u])}`,
        hi,
        0.04 * u,
        { 'stroke-opacity': 0.45 },
      )
    )
  }
  const caps = {
    crop: `M ${pt([cx - 0.36 * u, y - 0.02 * u])} C ${pt([cx - 0.39 * u, y - 0.46 * u])} ${pt([cx - 0.2 * u, y - 0.6 * u])} ${pt([cx, y - 0.6 * u])} C ${pt([cx + 0.2 * u, y - 0.6 * u])} ${pt([cx + 0.39 * u, y - 0.46 * u])} ${pt([cx + 0.36 * u, y - 0.02 * u])} C ${pt([cx + 0.31 * u, y - 0.26 * u])} ${pt([cx + 0.14 * u, y - 0.34 * u])} ${pt([cx, y - 0.33 * u])} C ${pt([cx - 0.14 * u, y - 0.34 * u])} ${pt([cx - 0.31 * u, y - 0.26 * u])} ${pt([cx - 0.36 * u, y - 0.02 * u])} Z`,
    buzz: `M ${pt([cx - 0.345 * u, y - 0.08 * u])} C ${pt([cx - 0.36 * u, y - 0.44 * u])} ${pt([cx - 0.2 * u, y - 0.53 * u])} ${pt([cx, y - 0.53 * u])} C ${pt([cx + 0.2 * u, y - 0.53 * u])} ${pt([cx + 0.36 * u, y - 0.44 * u])} ${pt([cx + 0.345 * u, y - 0.08 * u])} C ${pt([cx + 0.3 * u, y - 0.3 * u])} ${pt([cx + 0.14 * u, y - 0.4 * u])} ${pt([cx, y - 0.4 * u])} C ${pt([cx - 0.14 * u, y - 0.4 * u])} ${pt([cx - 0.3 * u, y - 0.3 * u])} ${pt([cx - 0.345 * u, y - 0.08 * u])} Z`,
    part: `M ${pt([cx - 0.37 * u, y + 0.02 * u])} C ${pt([cx - 0.42 * u, y - 0.5 * u])} ${pt([cx - 0.1 * u, y - 0.66 * u])} ${pt([cx + 0.1 * u, y - 0.62 * u])} C ${pt([cx + 0.32 * u, y - 0.58 * u])} ${pt([cx + 0.42 * u, y - 0.4 * u])} ${pt([cx + 0.37 * u, y + 0.0 * u])} C ${pt([cx + 0.33 * u, y - 0.22 * u])} ${pt([cx + 0.2 * u, y - 0.3 * u])} ${pt([cx + 0.06 * u, y - 0.36 * u])} C ${pt([cx - 0.1 * u, y - 0.24 * u])} ${pt([cx - 0.3 * u, y - 0.22 * u])} ${pt([cx - 0.37 * u, y + 0.02 * u])} Z`,
  }
  return (
    path(caps[look.style], { fill: c, opacity: look.style === 'buzz' ? 0.92 : 1 }) +
    stroke(
      `M ${pt([cx - 0.22 * u, y - 0.44 * u])} Q ${pt([cx - 0.02 * u, y - 0.56 * u])} ${pt([cx + 0.2 * u, y - 0.46 * u])}`,
      hi,
      0.05 * u,
      { 'stroke-opacity': 0.4 },
    )
  )
}

function curls(ctx, B, [x, y], r, c, hi, side) {
  const { u } = B
  const o = []
  const n = side ? 9 : 11
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 + i / (n - 1))
    const cxx = x + Math.cos(a) * r * (side ? 0.95 : 1)
    const cyy = y + Math.sin(a) * r * 0.62 + 0.06 * u
    o.push(`<circle cx="${r1(cxx)}" cy="${r1(cyy)}" r="${r1(0.13 * u)}" fill="${c}"/>`)
  }
  o.push(
    `<ellipse cx="${r1(x)}" cy="${r1(y + 0.04 * u)}" rx="${r1(r * 0.98)}" ry="${r1(r * 0.55)}" fill="${c}"/>`,
  )
  for (let i = 0; i < 6; i++)
    o.push(
      `<circle cx="${r1(x - r * 0.6 + i * r * 0.24)}" cy="${r1(y - r * 0.32 + (i % 2) * 0.05 * u)}" r="${r1(0.05 * u)}" fill="${hi}" fill-opacity="0.35"/>`,
    )
  return o.join('')
}

function headSide(ctx, B) {
  const { cx, u, headY: y, look } = B
  const skin = look.skin
  const o = []
  o.push(
    path(
      `M ${pt([cx - 0.12 * u, B.neckTop - 0.12 * u])} L ${pt([cx + 0.18 * u, B.neckTop - 0.16 * u])} L ${pt([cx + 0.2 * u, B.neckY + 0.1 * u])} L ${pt([cx - 0.16 * u, B.neckY + 0.14 * u])} Z`,
      { fill: shade(skin, 0.06) },
    ),
  )
  const d = `M ${pt([cx, y - 0.48 * u])} C ${pt([cx - 0.28 * u, y - 0.48 * u])} ${pt([cx - 0.38 * u, y - 0.28 * u])} ${pt([cx - 0.38 * u, y - 0.06 * u])} L ${pt([cx - 0.45 * u, y + 0.12 * u])} L ${pt([cx - 0.37 * u, y + 0.18 * u])} C ${pt([cx - 0.38 * u, y + 0.3 * u])} ${pt([cx - 0.34 * u, y + 0.45 * u])} ${pt([cx - 0.18 * u, y + 0.48 * u])} C ${pt([cx - 0.04 * u, y + 0.5 * u])} ${pt([cx + 0.1 * u, y + 0.42 * u])} ${pt([cx + 0.16 * u, y + 0.32 * u])} C ${pt([cx + 0.38 * u, y + 0.26 * u])} ${pt([cx + 0.44 * u, y])} ${pt([cx + 0.4 * u, y - 0.2 * u])} C ${pt([cx + 0.36 * u, y - 0.42 * u])} ${pt([cx + 0.2 * u, y - 0.48 * u])} ${pt([cx, y - 0.48 * u])} Z`
  o.push(path(d, { fill: skinShade(ctx, B, 's') }))
  o.push(
    `<ellipse cx="${r1(cx + 0.08 * u)}" cy="${r1(y + 0.04 * u)}" rx="${r1(0.07 * u)}" ry="${r1(0.12 * u)}" fill="${shade(skin, 0.1)}"/>`,
  )
  o.push(hair(ctx, B, 'side'))
  return o.join('')
}

/* ---------------- side-view garments ---------------- */

function topSide(ctx, B, spec, colour) {
  const pal = palette(colour)
  const { cx, u, top } = B
  const ease =
    ({ slim: 1.04, regular: 1.1, relaxed: 1.17, oversized: 1.24 }[spec.fit] ?? 1.1) *
    (spec.layer === 'outer' ? 1.08 : 1)
  const hems = {
    boxy: 4.0,
    tee: 4.25,
    tank: 4.15,
    shirt: 4.45,
    outer: 4.6,
    blazer: 4.7,
    parka: 5.1,
  }
  const hemY = top + (hems[spec.length] ?? 4.3) * u
  const e = ease * B.build
  const ny = B.neckY
  const body =
    `M ${pt([cx - 0.17 * u, ny + 0.02 * u])} C ${pt([cx - 0.3 * u, ny + 0.1 * u])} ${pt([cx - 0.5 * u * e, B.armpitY - 0.4 * u])} ${pt([cx - 0.52 * u * e, B.armpitY])} ` +
    `L ${pt([cx - 0.46 * u * e, hemY])} L ${pt([cx + 0.44 * u * e, hemY])} L ${pt([cx + 0.42 * u * e, B.waistY])} ` +
    `C ${pt([cx + 0.46 * u * e, B.armpitY])} ${pt([cx + 0.4 * u * e, B.shoulderY + 0.05 * u])} ${pt([cx + 0.15 * u, ny - 0.04 * u])} Q ${pt([cx, ny - 0.1 * u])} ${pt([cx - 0.17 * u, ny + 0.02 * u])} Z`
  const k = (0.22 * u) / 58
  const tex = texture(ctx, spec.texture, pal, k)
  const clip = ctx.clip(`<path d="${body}"/>`)
  const box = `x="${r1(cx - 1.2 * u)}" y="${r1(ny - 0.3 * u)}" width="${r1(2.4 * u)}" height="${r1(hemY - ny + 0.6 * u)}"`
  const lit = `ts${Math.round(u)}`
  ctx.def(
    lit,
    `<linearGradient id="${lit}" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stop-color="#fff" stop-opacity="0.1"/><stop offset="0.6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.14"/></linearGradient>`,
  )
  const o = []
  if (spec.neck === 'hood')
    o.push(
      `<ellipse cx="${r1(cx + 0.28 * u)}" cy="${r1(ny + 0.08 * u)}" rx="${r1(0.24 * u)}" ry="${r1(0.32 * u)}" fill="${pal.band}" stroke="${pal.seam}" stroke-width="${r1(1.4 * k)}"/>`,
    )
  o.push(path(body, { fill: colour }))
  const inner = []
  if (tex) inner.push(`<rect ${box} fill="${tex}"/>`)
  inner.push(`<rect ${box} fill="url(#${lit})"/>`)
  inner.push(`<rect ${box} fill="#000" filter="${ctx.grain(1.4)}" opacity="0.1"/>`)
  if (spec.hemBand)
    inner.push(
      `<rect x="${r1(cx - u)}" y="${r1(hemY - 40 * k)}" width="${r1(2 * u)}" height="${r1(40 * k)}" fill="${pal.band}"/>`,
    )
  if (
    spec.placket === 'zip' ||
    spec.neck === 'lapel' ||
    spec.placket === true ||
    typeof spec.buttonCount === 'number'
  ) {
    inner.push(
      stroke(
        `M ${pt([cx - 0.5 * u * e, B.armpitY + 0.1 * u])} L ${pt([cx - 0.46 * u * e, hemY])}`,
        pal.seam,
        1.2 * k,
      ),
    )
  }
  o.push(g(inner.join(''), { 'clip-path': clip }))
  o.push(stroke(body, pal.seam, 1.3 * k, { 'stroke-opacity': 0.5 }))
  // Collar.
  if (spec.neck !== 'crew' && spec.neck !== 'tank' && spec.neck !== 'round') {
    const c = `M ${pt([cx + 0.16 * u, ny - 0.1 * u])} Q ${pt([cx, ny - 0.16 * u])} ${pt([cx - 0.18 * u, ny - 0.02 * u])} L ${pt([cx - 0.26 * u, ny + (spec.neck === 'lapel' ? 0.6 : 0.24) * u])} L ${pt([cx - 0.12 * u, ny + 0.1 * u])} Q ${pt([cx + 0.02 * u, ny + 0.0 * u])} ${pt([cx + 0.18 * u, ny + 0.04 * u])} Z`
    o.push(path(c, { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.3 * k }))
  } else {
    o.push(
      stroke(
        `M ${pt([cx + 0.15 * u, ny - 0.04 * u])} Q ${pt([cx, ny - 0.08 * u])} ${pt([cx - 0.17 * u, ny + 0.03 * u])}`,
        pal.band,
        7 * k,
      ),
    )
  }
  return { body: o.join(''), pal, k }
}

function sleeveSide(B, spec, colour, k) {
  const pal = palette(colour)
  const { u } = B
  const J = [B.cx + 0.02 * u, B.shoulderY + 0.12 * u]
  const W = [B.cx - 0.08 * u, B.top + 4.0 * u]
  const d = unit(sub(W, J))
  const n = [-d[1], d[0]]
  const ease =
    ({ slim: 1.04, regular: 1.1, relaxed: 1.17, oversized: 1.24 }[spec.fit] ?? 1.1) *
    (spec.layer === 'outer' ? 1.1 : 1)
  const long = spec.sleeve === 'long'
  const L = long
    ? Math.hypot(...sub(W, J)) + 0.04 * u
    : (spec.fit === 'oversized' ? 1.05 : 0.85) * u
  const end = add(J, d, L)
  const hw = (long ? 0.17 : 0.24) * u * ease
  const cap = 0.27 * u * ease
  const sd = `M ${pt(add(J, n, cap))} Q ${pt(add(J, d, -0.36 * u))} ${pt(add(J, n, -cap))} L ${pt(add(end, n, -hw))} L ${pt(add(end, n, hw))} Z`
  let o = path(sd, { fill: colour }) + path(sd, { fill: '#000', 'fill-opacity': 0.06 })
  if (long && spec.cuffs)
    o += path(
      `M ${pt(add(end, n, -hw))} L ${pt(add(end, n, hw))} L ${pt(add(add(end, d, -0.2 * u), n, hw))} L ${pt(add(add(end, d, -0.2 * u), n, -hw))} Z`,
      { fill: pal.band, stroke: pal.seam, 'stroke-width': 1.2 * k },
    )
  o += stroke(sd, pal.seam, 1.3 * k, { 'stroke-opacity': 0.55 })
  return { svg: o, J, W, d }
}

/* ---------------- accessories on the figure ---------------- */

function beanieOn(B, colour, view) {
  const pal = palette(colour)
  const { cx, u, headY: y } = B
  const off = view === 'side' ? 0.02 * u : 0
  const crown = `M ${pt([cx - 0.4 * u + off, y - 0.12 * u])} C ${pt([cx - 0.42 * u + off, y - 0.72 * u])} ${pt([cx + 0.42 * u + off, y - 0.72 * u])} ${pt([cx + 0.4 * u + off, y - 0.12 * u])} Z`
  const cuff = `<rect x="${r1(cx - 0.42 * u + off)}" y="${r1(y - 0.26 * u)}" width="${r1(0.84 * u)}" height="${r1(0.2 * u)}" rx="${r1(0.06 * u)}" fill="${pal.band}" stroke="${pal.seam}" stroke-width="1"/>`
  let o = path(crown, { fill: colour, stroke: pal.seam, 'stroke-width': 1 })
  for (let i = -3; i <= 3; i++)
    o += stroke(
      `M ${pt([cx + i * 0.1 * u + off, y - 0.62 * u + Math.abs(i) * 0.04 * u])} L ${pt([cx + i * 0.11 * u + off, y - 0.2 * u])}`,
      pal.mark,
      1.4,
      { 'stroke-opacity': 0.4 },
    )
  o += cuff
  for (let i = -7; i <= 7; i++)
    o += stroke(
      `M ${pt([cx + i * 0.055 * u + off, y - 0.25 * u])} L ${pt([cx + i * 0.055 * u + off, y - 0.07 * u])}`,
      pal.mark,
      1.2,
      { 'stroke-opacity': 0.4 },
    )
  if (view === 'front')
    o += `<rect x="${r1(cx - 0.08 * u)}" y="${r1(y - 0.21 * u)}" width="${r1(0.16 * u)}" height="${r1(0.09 * u)}" rx="1" fill="#F1EDE4"/>`
  return o
}

function beltOn(B, colour) {
  const { cx, u, waistY } = B
  const pal = palette(colour)
  const metal = colour === '#1A1A1A' ? '#B9B7B1' : '#C2A060'
  const w = B.waistHalf * 1.1
  return (
    `<rect x="${r1(cx - w)}" y="${r1(waistY + 0.04 * u)}" width="${r1(2 * w)}" height="${r1(0.15 * u)}" fill="${colour}" stroke="${pal.seam}" stroke-width="1"/>` +
    `<rect x="${r1(cx - 0.11 * u)}" y="${r1(waistY + 0.01 * u)}" width="${r1(0.22 * u)}" height="${r1(0.21 * u)}" rx="${r1(0.03 * u)}" fill="none" stroke="${metal}" stroke-width="${r1(0.035 * u)}"/>`
  )
}

function toteOn(ctx, B, colour, part) {
  const pal = palette(colour)
  const { cx, u } = B
  const x = cx + B.shoulderHalf + 0.15 * u
  const y0 = B.top + 3.75 * u
  if (part === 'bag') {
    const d = `M ${pt([x - 0.48 * u, y0])} L ${pt([x + 0.48 * u, y0])} L ${pt([x + 0.54 * u, y0 + 1.25 * u])} L ${pt([x - 0.54 * u, y0 + 1.25 * u])} Z`
    return (
      path(d, { fill: colour, stroke: pal.seam, 'stroke-width': 1 }) +
      path(d, { fill: texture(ctx, 'canvas', pal, 0.35) }) +
      `<rect x="${r1(x - 0.48 * u)}" y="${r1(y0)}" width="${r1(0.96 * u)}" height="${r1(0.12 * u)}" fill="${pal.band}"/>` +
      `<rect x="${r1(x - 0.14 * u)}" y="${r1(y0 + 0.36 * u)}" width="${r1(0.28 * u)}" height="${r1(0.12 * u)}" rx="1" fill="${pal.light ? '#141312' : '#F1EDE4'}"/>`
    )
  }
  return (
    stroke(
      `M ${pt([x - 0.3 * u, y0 + 0.04 * u])} C ${pt([x - 0.5 * u, B.top + 2.4 * u])} ${pt([cx + B.shoulderHalf * 0.55, B.shoulderY - 0.12 * u])} ${pt([cx + B.shoulderHalf * 0.4, B.shoulderY])}`,
      colour,
      0.12 * u,
    ) +
    stroke(
      `M ${pt([x + 0.3 * u, y0 + 0.04 * u])} C ${pt([x + 0.1 * u, B.top + 2.4 * u])} ${pt([cx + B.shoulderHalf * 0.75, B.shoulderY - 0.1 * u])} ${pt([cx + B.shoulderHalf * 0.55, B.shoulderY])}`,
      shade(colour, 0.1),
      0.12 * u,
    )
  )
}

/* ---------------- the figure ---------------- */

/**
 * Draws a dressed figure. `outfit`: { top, outer?, bottom, shoes, beanie?, belt?, tote?, tuck? }
 * where top/outer/bottom are { spec, colour } and shoes { kind, colour, accent? }.
 */
export function drawFigure(ctx, B, outfit, view) {
  if (view === 'right')
    return g(drawFigure(ctx, B, outfit, 'left'), {
      transform: `translate(${r1(2 * B.cx)} 0) scale(-1 1)`,
    })
  const { cx, u, look } = B
  const skin = look.skin
  const o = []
  // Ground shadow.
  o.push(
    `<ellipse cx="${r1(cx)}" cy="${r1(B.ground)}" rx="${r1(view === 'left' ? 0.9 * u : 1.05 * u)}" ry="${r1(0.12 * u)}" fill="#2b2620" fill-opacity="0.18" filter="${ctx.blur(0.08 * u)}"/>`,
  )

  if (view === 'left') {
    const shoe = outfit.shoes
    const scale = (0.78 * u) / 540
    for (const [dx, tone] of [
      [0.12 * u, 0.12],
      [-0.02 * u, 0],
    ]) {
      const colour = tone ? shade(shoe.colour, tone) : shoe.colour
      o.push(
        g(shoeSide(ctx, shoe.kind, colour, { accent: shoe.accent }), {
          transform: `translate(${r1(cx - 0.5 * u + dx)} ${r1(B.ground - 214 * scale)}) scale(${r1(scale * 1000) / 1000})`,
        }),
      )
    }
    if (outfit.tote)
      o.push(
        g(toteOn(ctx, B, outfit.tote, 'bag'), {
          transform: `translate(${r1(-B.shoulderHalf - 0.2 * u)} 0)`,
        }),
      )
    o.push(drawBottomSide(ctx, B, outfit.bottom.spec, outfit.bottom.colour))
    if (outfit.belt)
      o.push(
        `<rect x="${r1(cx - 0.4 * u)}" y="${r1(B.waistY + 0.04 * u)}" width="${r1(0.82 * u)}" height="${r1(0.15 * u)}" fill="${outfit.belt}"/>`,
      )
    o.push(headSide(ctx, B))
    const layers = [outfit.top, outfit.outer].filter(Boolean)
    let last
    for (const layer of layers) {
      if (outfit.tuck && layer === outfit.top) layer.spec = { ...layer.spec, length: 'boxy' }
      last = topSide(ctx, B, layer.spec, layer.colour)
      o.push(last.body)
    }
    const arm = layers.at(-1)
    const J = [cx + 0.02 * u, B.shoulderY + 0.12 * u]
    const W = [cx - 0.08 * u, B.top + 4.0 * u]
    o.push(limb(J, W, 0.13 * u, 0.08 * u, shade(skin, 0.04)))
    o.push(sleeveSide(B, arm.spec, arm.colour, last.k).svg)
    const hand = add(W, unit(sub(W, J)), 0.22 * u)
    o.push(
      `<ellipse cx="${r1(hand[0])}" cy="${r1(hand[1])}" rx="${r1(0.1 * u)}" ry="${r1(0.19 * u)}" fill="${skin}"/>`,
    )
    if (outfit.beanie) o.push(beanieOn(B, outfit.beanie, 'side'))
    return o.join('')
  }

  const back = view === 'back'
  // Shoes and trousers.
  for (const s of [-1, 1])
    o.push(
      shoeFront(outfit.shoes.kind, outfit.shoes.colour, cx + s * B.ankleX, B.ground, u, { back }),
    )
  if (outfit.tote && !back) o.push(toteOn(ctx, B, outfit.tote, 'bag'))
  const tuck = outfit.tuck
  const topLayer = (layer, under) => {
    const spec = tuck && layer === outfit.top ? { ...layer.spec, length: 'boxy' } : layer.spec
    const L = wornTopLandmarks(B, spec)
    if (tuck && layer === outfit.top) L.hemY = B.waistY + 0.3 * u
    return drawTop(ctx, L, spec, layer.colour, { view, worn: true, under })
  }
  const bottom = drawBottom(
    ctx,
    wornBottomLandmarks(B, outfit.bottom.spec),
    outfit.bottom.spec,
    outfit.bottom.colour,
    { view, worn: true },
  )
  const hood = outfit.outer?.spec.neck === 'hood' ? topLayer(outfit.outer).behind : ''
  if (tuck) {
    o.push(hood)
    o.push(armsFront(B))
    o.push(headNeckOnly(B))
    o.push(topLayer(outfit.top, skin).main)
    o.push(bottom)
  } else {
    o.push(bottom)
    o.push(hood)
    o.push(armsFront(B))
    o.push(headNeckOnly(B))
    o.push(topLayer(outfit.top, skin).main)
  }
  if (outfit.belt) o.push(beltOn(B, outfit.belt))
  if (outfit.outer) {
    const under = outfit.outer.spec.neck === 'lapel' ? outfit.top.colour : skin
    o.push(topLayer(outfit.outer, under).main)
  }
  if (outfit.tote && !back) o.push(toteOn(ctx, B, outfit.tote, 'strap'))
  o.push(headFront(ctx, B, back))
  if (outfit.beanie) o.push(beanieOn(B, outfit.beanie, back ? 'back' : 'front'))
  // Hands.
  for (const s of [1, -1]) {
    const W = s === 1 ? B.wrist : [2 * cx - B.wrist[0], B.wrist[1]]
    const J = s === 1 ? B.shoulderJoint : [2 * cx - B.shoulderJoint[0], B.shoulderJoint[1]]
    const h = add(W, unit(sub(W, J)), 0.2 * u)
    o.push(
      `<ellipse cx="${r1(h[0])}" cy="${r1(h[1])}" rx="${r1(0.11 * u)}" ry="${r1(0.2 * u)}" fill="${skin}" transform="rotate(${r1(s * -8)} ${r1(h[0])} ${r1(h[1])})"/>`,
    )
  }
  return o.join('')

  function armsFront(b) {
    const a = []
    for (const s of [1, -1]) {
      const J = s === 1 ? b.shoulderJoint : [2 * cx - b.shoulderJoint[0], b.shoulderJoint[1]]
      const W = s === 1 ? b.wrist : [2 * cx - b.wrist[0], b.wrist[1]]
      a.push(limb(J, W, 0.15 * u, 0.085 * u, shade(skin, 0.03)))
    }
    return a.join('')
  }
  function headNeckOnly(b) {
    return path(
      `M ${pt([cx - 0.17 * u, b.neckTop])} L ${pt([cx + 0.17 * u, b.neckTop])} L ${pt([cx + 0.24 * u, b.neckY + 0.2 * u])} L ${pt([cx - 0.24 * u, b.neckY + 0.2 * u])} Z`,
      { fill: shade(skin, 0.06) },
    )
  }
}
