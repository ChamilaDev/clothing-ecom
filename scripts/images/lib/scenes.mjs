import { beanieFlat, beltFlat, toteFlat } from './accessories.mjs'
import { drawBottom, flatBottomLandmarks } from './bottoms.mjs'
import { luminance } from './color.mjs'
import { BASE, bodyFor, drawFigure } from './figure.mjs'
import { shoeSide, shoeTop } from './shoes.mjs'
import { accentFor, specFor } from './specs.mjs'
import { Ctx, g } from './svg.mjs'
import { drawTop, flatTopLandmarks } from './tops.mjs'

/*
 * Whole images, as SVG strings:
 *   product photos (800×1000): front, back, detail (a close-up of the front), worn
 *   garment flats for the try-on (768×1024, white)
 *   demo-model photos and try-on results (768×1024)
 */

function studio(ctx, garment) {
  const light = luminance(garment) > 0.6
  const [a, b] = light ? ['#E3DED5', '#D6D0C5'] : ['#EEEAE3', '#E2DDD4']
  ctx.def(
    'bg',
    `<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`,
  )
  ctx.def(
    'vig',
    `<radialGradient id="vig" cx="0.45" cy="0.4" r="0.8"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.07"/></radialGradient>`,
  )
  return `<rect width="${ctx.width}" height="${ctx.height}" fill="url(#bg)"/><rect width="${ctx.width}" height="${ctx.height}" fill="url(#vig)"/>`
}

function room(ctx) {
  ctx.def(
    'wall',
    `<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ECE8E1"/><stop offset="0.82" stop-color="#E4DFD6"/><stop offset="0.82" stop-color="#DBD5CA"/><stop offset="1" stop-color="#D2CBBF"/></linearGradient>`,
  )
  ctx.def(
    'vig',
    `<radialGradient id="vig" cx="0.5" cy="0.45" r="0.8"><stop offset="0.5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.08"/></radialGradient>`,
  )
  return `<rect width="${ctx.width}" height="${ctx.height}" fill="url(#wall)"/><rect width="${ctx.width}" height="${ctx.height}" fill="url(#vig)"/>`
}

/** The flat drawing of a product in one colour (in an 800×1000 frame). */
function flat(ctx, product, colour, view) {
  const spec = specFor(product)
  const c = colour.hex
  switch (spec.kind) {
    case 'top': {
      const L = flatTopLandmarks(spec)
      const t = drawTop(ctx, L, spec, c, { view })
      const shift = spec.length === 'parka' ? -20 : spec.neck === 'hood' ? 10 : 0
      return g(t.behind + t.main, {
        transform: `translate(0 ${shift + (spec.neck === 'hood' && view === 'front' ? 40 : 0)})`,
      })
    }
    case 'bottom':
      return g(drawBottom(ctx, flatBottomLandmarks(spec), spec, c, { view }), {
        transform: 'translate(0 -20)',
      })
    case 'shoes': {
      const accent = accentFor(colour.name)
      if (view === 'back')
        return g(shoeTop(ctx, spec.shoe, c, { accent }), { transform: 'translate(200 240)' })
      const tall = spec.shoe === 'chelsea'
      return (
        g(shoeSide(ctx, spec.shoe, c, { accent }), {
          transform: `translate(${tall ? 190 : 140} ${tall ? 430 : 420}) scale(0.92)`,
          filter: ctx.shadow(0.8),
        }) +
        g(shoeSide(ctx, spec.shoe, c, { accent }), {
          transform: `translate(${tall ? 70 : 90} ${tall ? 700 : 560}) scale(1)`,
          filter: ctx.shadow(0.8),
        })
      )
    }
    case 'beanie':
      return beanieFlat(ctx, c, { view })
    case 'belt':
      return beltFlat(ctx, c, { view })
    case 'tote':
      return toteFlat(ctx, c, { view })
    default:
      return ''
  }
}

/** Where the detail photo zooms in, per kind. */
function focus(spec) {
  if (spec.kind === 'top')
    return spec.pocket === 'chore' || spec.pocket === 'blazer' ? [470, 420] : [430, 300]
  if (spec.kind === 'bottom') return spec.style === 'jeans' ? [300, 230] : [330, 210]
  if (spec.kind === 'shoes') return spec.shoe === 'chelsea' ? [480, 560] : [400, 620]
  if (spec.kind === 'beanie') return [400, 640]
  if (spec.kind === 'belt') return [400, 650]
  return [400, 520]
}

/** An outfit around one product: the base outfit with the product swapped in. */
export function outfitWith(product, colour) {
  const spec = specFor(product)
  const o = { top: { ...BASE.top }, bottom: { ...BASE.bottom }, shoes: { ...BASE.shoes } }
  const c = colour.hex
  if (spec.kind === 'top') {
    if (spec.layer === 'outer') o.outer = { spec, colour: c }
    else o.top = { spec, colour: c }
  }
  if (spec.kind === 'bottom') o.bottom = { spec, colour: c }
  if (spec.kind === 'shoes')
    o.shoes = { kind: spec.shoe, colour: c, accent: accentFor(colour.name) }
  if (spec.kind === 'beanie') o.beanie = c
  if (spec.kind === 'belt') {
    o.belt = c
    o.tuck = true
  }
  if (spec.kind === 'tote') o.tote = c
  return o
}

const MODEL_SCALE = { cx: 384, ground: 990, pxPerCm: 4.72 }

export function productPhoto(product, colour, index, models) {
  const ctx = new Ctx(800, 1000)
  const spec = specFor(product)
  const bg = studio(ctx, colour.hex)
  if (index === 0) return ctx.svg(flat(ctx, product, colour, 'front'), bg)
  if (index === 1) return ctx.svg(flat(ctx, product, colour, 'back'), bg)
  if (index === 2) {
    const [fx, fy] = focus(spec)
    const z = spec.kind === 'shoes' ? 2.1 : 2.5
    return ctx.svg(
      g(flat(ctx, product, colour, 'front'), {
        transform: `translate(400 500) scale(${z}) translate(${-fx} ${-fy})`,
      }),
      bg,
    )
  }
  // Worn: on one of the demo models, cropped to the product for small items.
  const model = models[(Number(product.id.slice(1)) - 1) % models.length]
  const B = bodyFor(model, { cx: 400, ground: 985, pxPerCm: 4.6 })
  const outfit = outfitWith(product, colour)
  const wall = room(ctx)
  const view = spec.kind === 'shoes' ? 'left' : 'front'
  let fig = drawFigure(ctx, B, outfit, view)
  if (spec.kind === 'shoes')
    fig = g(fig, {
      transform: `translate(400 600) scale(4.4) translate(${-(400 - 0.12 * B.u)} ${-(B.ground - 0.24 * B.u)})`,
    })
  if (spec.kind === 'top')
    fig = g(fig, {
      transform: `translate(400 520) scale(1.5) translate(-400 ${-(B.top + 2.9 * B.u)})`,
    })
  if (spec.kind === 'bottom')
    fig = g(fig, {
      transform: `translate(400 520) scale(1.3) translate(-400 ${-(B.top + 5.3 * B.u)})`,
    })
  if (spec.kind === 'beanie')
    fig = g(fig, {
      transform: `translate(400 520) scale(2.6) translate(${-400} ${-(B.headY + 0.15 * B.u)})`,
    })
  if (spec.kind === 'belt')
    fig = g(fig, { transform: `translate(400 480) scale(2.2) translate(${-400} ${-B.waistY})` })
  if (spec.kind === 'tote')
    fig = g(fig, {
      transform: `translate(400 520) scale(1.35) translate(${-430} ${-(B.top + 3.6 * B.u)})`,
    })
  return ctx.svg(fig, wall)
}

/** The flat garment sent to the try-on model: front view on white. */
export function garmentFlat(product) {
  const ctx = new Ctx(768, 1024)
  const colour = product.colours[0]
  return ctx.svg(
    g(flat(ctx, product, colour, 'front'), { transform: 'translate(-16 12) scale(1)' }),
    '<rect width="768" height="1024" fill="#FFFFFF"/>',
  )
}

export function modelPhoto(model, angle) {
  const ctx = new Ctx(768, 1024)
  const B = bodyFor(model, MODEL_SCALE)
  return ctx.svg(
    drawFigure(ctx, B, { top: BASE.top, bottom: BASE.bottom, shoes: BASE.shoes }, angle),
    room(ctx),
  )
}

export function lookPhoto(model, product, angle) {
  const ctx = new Ctx(768, 1024)
  const B = bodyFor(model, MODEL_SCALE)
  return ctx.svg(drawFigure(ctx, B, outfitWith(product, product.colours[0]), angle), room(ctx))
}
