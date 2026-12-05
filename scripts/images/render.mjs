/**
 * Generates every catalog, model and try-on image as an illustration and writes WebP files to
 * public/ (the paths src/data expects). A real photo can later replace any file one by one.
 *
 *   node scripts/images/render.mjs                 demo-model and try-on images
 *   node scripts/images/render.mjs --products      also the illustrated product images (this
 *                                                  overwrites the product photos in public/products)
 *   node scripts/images/render.mjs --only=polo     only paths containing "polo"
 *   node scripts/images/render.mjs --sheet=out.png a contact sheet of a sample, no files written
 *
 * Needs a Chromium browser (Edge or Chrome) and playwright-core, which is not a project
 * dependency: install it for the run with `npm i --no-save playwright-core`, or point
 * PLAYWRIGHT_CORE at an existing copy (a path to its index.mjs).
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createServer } from 'vite'
import { garmentFlat, lookPhoto, modelPhoto, productPhoto } from './lib/scenes.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')))

// Load the catalog through Vite, so the TypeScript data files are used as they are.
const vite = await createServer({
  root,
  logLevel: 'error',
  server: { middlewareMode: true },
  appType: 'custom',
})
const data = await vite.ssrLoadModule('/src/data/index.ts')
await vite.close()
const { products, demoModels, looks, ANGLES } = data

/** Every image: [public path, () => svg, width, height]. */
const jobs = []
for (const product of args.products ? products : []) {
  for (const colour of product.colours) {
    colour.images.forEach((src, i) =>
      jobs.push([src, () => productPhoto(product, colour, i, demoModels), 800, 1000]),
    )
  }
  if (product.tryOn) jobs.push([product.tryOn.garmentImage, () => garmentFlat(product), 768, 1024])
}
for (const model of demoModels) {
  for (const angle of ANGLES)
    jobs.push([model.photos[angle], () => modelPhoto(model, angle), 768, 1024])
}
const bySlug = new Map(products.map((p) => [p.id, p]))
for (const look of looks) {
  const model = demoModels.find((m) => m.id === look.modelId)
  const product = bySlug.get(look.productId)
  for (const angle of ANGLES)
    jobs.push([look.results[angle], () => lookPhoto(model, product, angle), 768, 1024])
}

let todo = jobs
if (args.only) todo = jobs.filter(([p]) => p.includes(args.only))

const pw = await import(
  process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : 'playwright-core'
)
const browser = await pw.chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' })
const page = await browser.newPage()
await page.setContent('<html><body></body></html>')

/** SVG → WebP in the browser (canvas.toDataURL). */
const toWebp = (items) =>
  page.evaluate(
    (items) =>
      Promise.all(
        items.map(
          ({ svg, w, h, quality }) =>
            new Promise((res, rej) => {
              const img = new Image()
              img.onload = () => {
                const c = document.createElement('canvas')
                c.width = w
                c.height = h
                c.getContext('2d').drawImage(img, 0, 0, w, h)
                res(c.toDataURL('image/webp', quality).split(',')[1])
              }
              img.onerror = () => rej(new Error('svg failed to load'))
              img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
            }),
        ),
      ),
    items,
  )

if (args.sheet) {
  // A grid of samples for review: one photo per product (4 views of a few), models and looks.
  const sample = args.only ? todo.slice(0, 24) : pickSample(jobs)
  const thumbs = await toWebp(sample.map(([, svg, w, h]) => ({ svg: svg(), w, h, quality: 0.8 })))
  const cols = Number(args.cols ?? 6)
  const tw = Number(args.tw ?? 240)
  const html = `<html><body style="margin:0;background:#fff;display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:6px;padding:6px;font:11px Arial">${thumbs.map((b, i) => `<figure style="margin:0"><img src="data:image/webp;base64,${b}" style="width:${tw}px;display:block"/><figcaption>${sample[i][0].split('/').slice(-3).join('/')}</figcaption></figure>`).join('')}</body></html>`
  await page.setContent(html)
  await page.setViewportSize({ width: cols * (tw + 6) + 6, height: 800 })
  await page.screenshot({ path: args.sheet, fullPage: true })
  console.log(`sheet: ${sample.length} images → ${args.sheet}`)
} else {
  const started = Date.now()
  for (let i = 0; i < todo.length; i += 8) {
    const batch = todo.slice(i, i + 8)
    const out = await toWebp(batch.map(([, svg, w, h]) => ({ svg: svg(), w, h, quality: 0.84 })))
    batch.forEach(([src], j) => {
      const file = resolve(root, 'public', src.replace(/^\//, ''))
      mkdirSync(dirname(file), { recursive: true })
      writeFileSync(file, Buffer.from(out[j], 'base64'))
    })
    process.stdout.write(`\r${Math.min(i + 8, todo.length)}/${todo.length}`)
  }
  console.log(`\nwrote ${todo.length} images in ${((Date.now() - started) / 1000).toFixed(1)}s`)
}
await browser.close()

function pickSample(all) {
  const want = (s) => all.find(([p]) => p.endsWith(s))
  const picks = [
    '/heavyweight-boxy-tee/off-white-1.webp',
    '/pima-crew-tee/navy-1.webp',
    '/garment-dyed-pocket-tee/rust-1.webp',
    '/waffle-long-sleeve-tee/charcoal-1.webp',
    '/ribbed-cotton-tank/moss-1.webp',
    '/knitted-cotton-polo/tobacco-1.webp',
    '/classic-pique-polo/forest-1.webp',
    '/open-collar-resort-polo/stone-1.webp',
    '/merino-long-sleeve-polo/burgundy-1.webp',
    '/oxford-button-down-shirt/light-blue-1.webp',
    '/linen-camp-collar-shirt/sage-1.webp',
    '/brushed-flannel-check-shirt/green-check-1.webp',
    '/poplin-dress-shirt/white-1.webp',
    '/corduroy-shirt/tobacco-1.webp',
    '/relaxed-wool-overshirt/olive-1.webp',
    '/cotton-chore-jacket/indigo-1.webp',
    '/quilted-liner-jacket/olive-1.webp',
    '/unstructured-wool-blazer/charcoal-1.webp',
    '/lightweight-rain-parka/khaki-1.webp',
    '/pleated-wide-trouser/charcoal-1.webp',
    '/relaxed-chino/khaki-1.webp',
    '/drawstring-linen-trouser/sand-1.webp',
    '/straight-selvedge-jeans/indigo-rinse-1.webp',
    '/straight-selvedge-jeans/indigo-rinse-2.webp',
    '/suede-derby-shoe/tobacco-1.webp',
    '/leather-court-sneaker/off-white-green-1.webp',
    '/canvas-low-top/navy-1.webp',
    '/leather-chelsea-boot/black-1.webp',
    '/leather-court-sneaker/white-2.webp',
    '/merino-beanie/rust-1.webp',
    '/leather-belt/tan-1.webp',
    '/canvas-tote-bag/ecru-1.webp',
    '/oxford-button-down-shirt/light-blue-2.webp',
    '/oxford-button-down-shirt/light-blue-3.webp',
    '/oxford-button-down-shirt/light-blue-4.webp',
    '/unstructured-wool-blazer/charcoal-4.webp',
    '/models/kai/front.webp',
    '/models/noor/front.webp',
    '/models/theo/left.webp',
    '/models/ama/back.webp',
    '/looks/kai/knitted-cotton-polo/front.webp',
    '/looks/noor/lightweight-rain-parka/front.webp',
    '/looks/theo/brushed-flannel-check-shirt/left.webp',
    '/looks/ama/unstructured-wool-blazer/front.webp',
    '/looks/kai/cotton-chore-jacket/back.webp',
    '/relaxed-chino/khaki-4.webp',
    '/leather-chelsea-boot/black-4.webp',
    '/merino-beanie/rust-4.webp',
  ]
  return picks.map(want).filter(Boolean)
}
