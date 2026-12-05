/**
 * Turns the source photos in photos-incoming/ into the catalog's product images: each photo is
 * fitted onto a white 800×1000 (4:5) canvas, then saved
 * as WebP under public/products/<slug>/<colour-slug>-1.webp.
 *
 *   node scripts/photos/process.mjs <manifest.json>
 *
 * The manifest is a list of { src, out, kind } (paths relative to the project root). Needs a
 * Chromium browser and playwright-core, like scripts/images/render.mjs (PLAYWRIGHT_CORE can point
 * at an existing copy).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const manifest = JSON.parse(readFileSync(process.argv[2], 'utf8'))

/** Products photographed as objects (not worn) get more air around them. */
const OBJECT_KINDS = /shoe|sneaker|boot|beanie|tote|tee$/

const pw = await import(
  process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : 'playwright-core'
)
const browser = await pw.chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? 'msedge' })
const page = await browser.newPage()
await page.setContent('<html><body></body></html>')

for (const item of manifest) {
  const src = `data:image/jpeg;base64,${readFileSync(resolve(root, item.src)).toString('base64')}`
  const pad = OBJECT_KINDS.test(item.kind) ? 0.1 : 0.02
  const b64 = await page.evaluate(
    ({ src, pad }) =>
      new Promise((res, rej) => {
        const img = new Image()
        img.onload = () => {
          const W = 800
          const H = 1000
          const c = document.createElement('canvas')
          c.width = W
          c.height = H
          const g = c.getContext('2d')
          // Product photos are shot on white; fill the padding to match.
          g.fillStyle = '#FFFFFF'
          g.fillRect(0, 0, W, H)
          const s = Math.min(
            (W * (1 - 2 * pad)) / img.naturalWidth,
            (H * (1 - 2 * pad)) / img.naturalHeight,
          )
          const w = img.naturalWidth * s
          const h = img.naturalHeight * s
          g.imageSmoothingQuality = 'high'
          g.drawImage(img, (W - w) / 2, (H - h) / 2, w, h)
          res(c.toDataURL('image/webp', 0.9).split(',')[1])
        }
        img.onerror = () => rej(new Error('image failed to load'))
        img.src = src
      }),
    { src, pad },
  )
  const out = resolve(root, item.out)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, Buffer.from(b64, 'base64'))
}
console.log(`wrote ${manifest.length} images`)
await browser.close()
