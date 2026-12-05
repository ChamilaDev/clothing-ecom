import { categoryLabels } from '@/data'
import { COLOUR_FAMILIES, FIT_LABELS, formatPrice } from '@/lib'
import type { ShopQuery } from '@/lib/shopParams'

/** `remove` works on the latest state, so removing two chips quickly keeps both removals. */
export type Chip = {
  key: string
  label: string
  remove: (latest: ShopQuery) => Partial<ShopQuery>
}

/** One removable chip per active filter, in the order the controls appear on the page. */
export function getChips(query: ShopQuery, bounds: { min: number; max: number }): Chip[] {
  const chips: Chip[] = []
  query.types.forEach((t) =>
    chips.push({
      key: `type-${t}`,
      label: categoryLabels[t],
      remove: (q) => ({ types: q.types.filter((v) => v !== t) }),
    }),
  )
  if (query.tryOn)
    chips.push({ key: 'tryon', label: 'Try-On ready', remove: () => ({ tryOn: false }) })
  query.sizes.forEach((s) =>
    chips.push({
      key: `size-${s}`,
      label: `Size ${s}`,
      remove: (q) => ({ sizes: q.sizes.filter((v) => v !== s) }),
    }),
  )
  query.colours.forEach((c) =>
    chips.push({
      key: `colour-${c}`,
      label: COLOUR_FAMILIES.find((f) => f.family === c)?.label ?? c,
      remove: (q) => ({ colours: q.colours.filter((v) => v !== c) }),
    }),
  )
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    chips.push({
      key: 'price',
      label: `${formatPrice(query.minPrice ?? bounds.min)} – ${formatPrice(query.maxPrice ?? bounds.max)}`,
      remove: () => ({ minPrice: undefined, maxPrice: undefined }),
    })
  }
  query.fits.forEach((f) =>
    chips.push({
      key: `fit-${f}`,
      label: `${FIT_LABELS[f]} fit`,
      remove: (q) => ({ fits: q.fits.filter((v) => v !== f) }),
    }),
  )
  return chips
}
