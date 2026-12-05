import {
  ACCESSORY_SIZES,
  APPAREL_SIZES,
  CATEGORIES,
  FITS,
  SHOE_SIZES,
  WAIST_SIZES,
  categoryLabels,
  type Category,
  type ColourFamily,
  type Fit,
  type Product,
  type Size,
} from '@/data'
import { getCurrentPrice, isOnSale } from './catalog'
import { FEATURES } from '@/config/features'

/* ---------------- Filtering ---------------- */

export type ProductFilters = {
  /** Free-text search over name, category, colours and tags. Every word must match. */
  query?: string
  categories?: Category[]
  /** Matches if the product comes in any of these sizes (and it is not sold out). */
  sizes?: Size[]
  /** Matches if any of the product's colours is in one of these families. */
  colourFamilies?: ColourFamily[]
  /** Matches products with one of these fits (products without a fit never match). */
  fits?: Fit[]
  /** Inclusive bounds on the current (sale) price. */
  minPrice?: number
  maxPrice?: number
  tryOnOnly?: boolean
  onSaleOnly?: boolean
}

function searchText(product: Product): string {
  return [
    product.name,
    categoryLabels[product.category],
    ...product.colours.map((c) => `${c.name} ${c.family}`),
    ...product.tags,
    FEATURES.aiTryOn && product.tryOn ? 'try-on try on ai' : '',
  ]
    .join(' ')
    .toLowerCase()
}

export function filterProducts(list: Product[], filters: ProductFilters): Product[] {
  const words = filters.query?.toLowerCase().trim().split(/\s+/).filter(Boolean) ?? []

  return list.filter((product) => {
    if (words.length > 0) {
      const text = searchText(product)
      if (!words.every((word) => text.includes(word))) return false
    }
    if (filters.categories?.length && !filters.categories.includes(product.category)) return false
    if (filters.sizes?.length) {
      const inStock = product.sizes.filter((s) => !product.soldOutSizes?.includes(s))
      if (!filters.sizes.some((s) => inStock.includes(s))) return false
    }
    if (filters.colourFamilies?.length) {
      const families = filters.colourFamilies
      if (!product.colours.some((c) => families.includes(c.family))) return false
    }
    if (filters.fits?.length && (!product.fit || !filters.fits.includes(product.fit))) return false
    const price = getCurrentPrice(product)
    if (filters.minPrice !== undefined && price < filters.minPrice) return false
    if (filters.maxPrice !== undefined && price > filters.maxPrice) return false
    if (filters.tryOnOnly && !product.tryOn) return false
    if (filters.onSaleOnly && !isOnSale(product)) return false
    return true
  })
}

/* ---------------- Sorting ---------------- */

export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
] as const

export type SortOption = (typeof SORT_OPTIONS)[number]['value']

export function isSortOption(value: string): value is SortOption {
  return SORT_OPTIONS.some((option) => option.value === value)
}

/** Returns a new array; the input is not changed. `featured` keeps the catalog order. */
export function sortProducts(list: Product[], sort: SortOption): Product[] {
  const copy = [...list]
  switch (sort) {
    case 'featured':
      return copy
    case 'newest':
      return copy.sort((a, b) => b.addedAt.localeCompare(a.addedAt))
    case 'price-asc':
      return copy.sort((a, b) => getCurrentPrice(a) - getCurrentPrice(b))
    case 'price-desc':
      return copy.sort((a, b) => getCurrentPrice(b) - getCurrentPrice(a))
  }
}

/* ---------------- Facets (options for the filter UI) ---------------- */

const SIZE_ORDER: readonly Size[] = [
  ...APPAREL_SIZES,
  ...WAIST_SIZES,
  ...SHOE_SIZES,
  ...ACCESSORY_SIZES,
]

/** Swatch colour and label for each colour family, in the order the filter shows them. */
export const COLOUR_FAMILIES: { family: ColourFamily; label: string; hex: string }[] = [
  { family: 'black', label: 'Black', hex: '#1A1A1A' },
  { family: 'white', label: 'White', hex: '#F7F6F2' },
  { family: 'grey', label: 'Grey', hex: '#8E8D89' },
  { family: 'beige', label: 'Beige', hex: '#D8C8A8' },
  { family: 'brown', label: 'Brown', hex: '#8A5A3B' },
  { family: 'green', label: 'Green', hex: '#5E6142' },
  { family: 'navy', label: 'Navy', hex: '#1F2A44' },
  { family: 'blue', label: 'Blue', hex: '#9DB8D4' },
  { family: 'red', label: 'Red', hex: '#A4533A' },
  { family: 'pink', label: 'Pink', hex: '#E8C9C5' },
]

export const FIT_LABELS: Record<Fit, string> = {
  slim: 'Slim',
  regular: 'Regular',
  relaxed: 'Relaxed',
  oversized: 'Oversized',
}

type Counted<T> = { value: T; count: number }

export type Facets = {
  categories: Counted<Category>[]
  sizes: Size[]
  colourFamilies: Counted<ColourFamily>[]
  fits: Counted<Fit>[]
  priceRange: { min: number; max: number }
}

function countBy<T extends string>(order: readonly T[], values: T[]): Counted<T>[] {
  const counts = new Map<T, number>()
  values.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1))
  return order
    .filter((v) => counts.has(v))
    .map((value) => ({ value, count: counts.get(value) ?? 0 }))
}

/** The filter options that make sense for a list, each in a fixed, natural order with counts. */
export function getFacets(list: Product[]): Facets {
  const sizes = new Set<Size>()
  let min = Infinity
  let max = 0
  for (const product of list) {
    product.sizes.forEach((s) => sizes.add(s))
    const price = getCurrentPrice(product)
    min = Math.min(min, price)
    max = Math.max(max, price)
  }

  return {
    categories: countBy(
      CATEGORIES,
      list.map((p) => p.category),
    ),
    sizes: SIZE_ORDER.filter((s) => sizes.has(s)),
    colourFamilies: countBy(
      COLOUR_FAMILIES.map((c) => c.family),
      list.flatMap((p) => [...new Set(p.colours.map((c) => c.family))]),
    ),
    fits: countBy(
      FITS,
      list.flatMap((p) => (p.fit ? [p.fit] : [])),
    ),
    priceRange: list.length ? { min, max } : { min: 0, max: 0 },
  }
}

/** One product list for the shop page: filter, then sort. */
export function queryProducts(
  list: Product[],
  filters: ProductFilters,
  sort: SortOption = 'featured',
): Product[] {
  return sortProducts(filterProducts(list, filters), sort)
}
