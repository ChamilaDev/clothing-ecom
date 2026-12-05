import { mixHex } from './color'
import { hasImage } from './images'

type LookImage = {
  /** The result photo; a tinted placeholder is drawn while it doesn't exist. */
  src?: string
  /** Placeholder tint (the garment colour) and caption. */
  tint: string
  label: string
  /** File name without extension, e.g. "tint-kai-pima-crew-tee". */
  fileName: string
}

const WIDTH = 768
const HEIGHT = 1024
const STRIP = 64

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

/** Draws the image to fill the area (like `object-fit: cover`). */
function drawCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, height: number) {
  const scale = Math.max(WIDTH / image.naturalWidth, height / image.naturalHeight)
  const w = image.naturalWidth * scale
  const h = image.naturalHeight * scale
  ctx.drawImage(image, (WIDTH - w) / 2, (height - h) / 2, w, h)
}

function drawPlaceholder(
  ctx: CanvasRenderingContext2D,
  tint: string,
  label: string,
  height: number,
) {
  ctx.fillStyle = mixHex(tint, '#E4E0D8', 0.45)
  ctx.fillRect(0, 0, WIDTH, height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgb(20 19 18 / 0.08)'
  ctx.font = '600 96px "Inter Tight", system-ui, sans-serif'
  ctx.fillText('HUE & CO', WIDTH / 2, height / 2)
  ctx.fillStyle = '#141312'
  ctx.font = '500 22px Inter, system-ui, sans-serif'
  ctx.fillText(label.toUpperCase(), WIDTH / 2, height - 48)
}

/**
 * Saves the try-on result as a PNG, with a small "Hue & Co · AI try-on (demo)" strip at the
 * bottom so a shared image says what it is. Everything happens in the browser (canvas → blob →
 * temporary link); nothing is uploaded.
 */
export async function downloadLook({ src, tint, label, fileName }: LookImage): Promise<void> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const imageHeight = HEIGHT - STRIP
  let drawn = false
  if (src && hasImage(src)) {
    try {
      drawCover(ctx, await loadImage(src), imageHeight)
      drawn = true
    } catch {
      // Missing or broken file: the placeholder below.
    }
  }
  if (!drawn) drawPlaceholder(ctx, tint, label, imageHeight)

  ctx.fillStyle = '#141312'
  ctx.fillRect(0, imageHeight, WIDTH, STRIP)
  ctx.fillStyle = '#F4F2EE'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  ctx.font = '600 20px "Inter Tight", system-ui, sans-serif'
  ctx.fillText('Hue & Co', 28, imageHeight + STRIP / 2)
  ctx.textAlign = 'right'
  ctx.font = '400 18px Inter, system-ui, sans-serif'
  ctx.fillText('AI try-on (demo)', WIDTH - 28, imageHeight + STRIP / 2)

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${fileName}.png`
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
