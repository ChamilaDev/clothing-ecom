import { contrastRatio } from './contrast'

/** Mix two hex colours in sRGB. `amount` is the share of `a` (0–1). */
export function mixHex(a: string, b: string, amount: number): string {
  const ca = toRgb(a)
  const cb = toRgb(b)
  const mixed = ca.map((channel, i) => Math.round(channel * amount + (cb[i] ?? 0) * (1 - amount)))
  return `#${mixed.map((c) => c.toString(16).padStart(2, '0')).join('')}`
}

/** The first of `candidates` that reaches 4.5:1 on `background`, else the one with most contrast. */
export function readableOn(background: string, candidates: string[]): string {
  let best = candidates[0] ?? '#000000'
  let bestRatio = 0
  for (const candidate of candidates) {
    const ratio = contrastRatio(candidate, background)
    if (ratio >= 4.5) return candidate
    if (ratio > bestRatio) {
      best = candidate
      bestRatio = ratio
    }
  }
  return best
}

export function isDark(hex: string): boolean {
  return contrastRatio(hex, '#FFFFFF') > contrastRatio(hex, '#141312')
}

function toRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '')
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number]
}
