import {
  ACCESSORY_SIZES,
  APPAREL_SIZES,
  CATEGORIES,
  FITS,
  SHOE_SIZES,
  WAIST_SIZES,
  type Category,
  type ColourFamily,
  type Fit,
  type Size,
} from '@/data'
import { COLOUR_FAMILIES, isSortOption, type ProductFilters, type SortOption } from './filters'
import { FEATURES } from '@/config/features'

/*
 * The shop page keeps all of its state in the query string, e.g.
 *   /shop/clothing?type=shirts&size=M,L&colour=navy&fit=relaxed&min=40&max=120&tryon=1&sort=price-asc&show=24
 * Parsing is forgiving: unknown or malformed values are dropped, never thrown.
 */

export const PAGE_SIZE = 12

export type ShopQuery = {
  /** Sub-category filter on group pages (all / new / clothing / sale). */
  types: Category[]
  sizes: Size[]
  colours: ColourFamily[]
  fits: Fit[]
  minPrice?: number
  maxPrice?: number
  tryOn: boolean
  sort: SortOption
  /** How many products are visible ("Load more" adds PAGE_SIZE). */
  show: number
}

/** The filters edited in the sidebar / sheet. */
export type FilterValues = Pick<ShopQuery, 'sizes' | 'colours' | 'fits' | 'minPrice' | 'maxPrice'>

/**
 * A change to the shop state, as values or as a function of the latest state. Toggles use the
 * function form so quick clicks never work from a stale copy (see useShopQuery).
 */
export type ShopUpdate = Partial<ShopQuery> | ((latest: ShopQuery) => Partial<ShopQuery>)

/** The same for the filter values only (shared by the sidebar and the mobile sheet's draft). */
export type FilterUpdate = (latest: FilterValues) => Partial<FilterValues>

export const DEFAULT_QUERY: ShopQuery = {
  types: [],
  sizes: [],
  colours: [],
  fits: [],
  tryOn: false,
  sort: 'featured',
  show: PAGE_SIZE,
}

const ALL_SIZES: readonly string[] = [
  ...APPAREL_SIZES,
  ...WAIST_SIZES,
  ...SHOE_SIZES,
  ...ACCESSORY_SIZES,
]
const ALL_FAMILIES: readonly string[] = COLOUR_FAMILIES.map((c) => c.family)

/** Comma-separated list, keeping only allowed values, without duplicates, in the allowed order. */
function parseList<T extends string>(raw: string | null, allowed: readonly string[]): T[] {
  if (!raw) return []
  const wanted = new Set(raw.split(',').map((v) => v.trim()))
  return allowed.filter((v) => wanted.has(v)) as T[]
}

function parsePrice(raw: string | null): number | undefined {
  if (raw === null || raw === '') return undefined
  const n = Number(raw)
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined
}

export function parseShopQuery(params: URLSearchParams): ShopQuery {
  const sort = params.get('sort') ?? ''
  const show = Number(params.get('show'))
  let minPrice = parsePrice(params.get('min'))
  let maxPrice = parsePrice(params.get('max'))
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    ;[minPrice, maxPrice] = [maxPrice, minPrice]
  }

  return {
    types: parseList<Category>(params.get('type'), CATEGORIES),
    sizes: parseList<Size>(params.get('size'), ALL_SIZES),
    colours: parseList<ColourFamily>(params.get('colour'), ALL_FAMILIES),
    fits: parseList<Fit>(params.get('fit'), FITS),
    minPrice,
    maxPrice,
    tryOn: FEATURES.aiTryOn && params.get('tryon') === '1',
    sort: isSortOption(sort) ? sort : DEFAULT_QUERY.sort,
    // Round up to a whole page; ignore nonsense.
    show:
      Number.isFinite(show) && show > PAGE_SIZE
        ? Math.ceil(Math.min(show, 500) / PAGE_SIZE) * PAGE_SIZE
        : PAGE_SIZE,
  }
}

/** Only non-default values are written, in a stable order, so URLs stay short and shareable. */
export function toSearchParams(query: ShopQuery): URLSearchParams {
  const params = new URLSearchParams()
  if (query.types.length) params.set('type', query.types.join(','))
  if (query.sizes.length) params.set('size', query.sizes.join(','))
  if (query.colours.length) params.set('colour', query.colours.join(','))
  if (query.fits.length) params.set('fit', query.fits.join(','))
  if (query.minPrice !== undefined) params.set('min', String(query.minPrice))
  if (query.maxPrice !== undefined) params.set('max', String(query.maxPrice))
  if (query.tryOn) params.set('tryon', '1')
  if (query.sort !== DEFAULT_QUERY.sort) params.set('sort', query.sort)
  if (query.show > PAGE_SIZE) params.set('show', String(query.show))
  return params
}

/** Filters for `filterProducts` from sidebar values plus the Try-On toggle. */
export function filtersFromValues(values: FilterValues, tryOn: boolean): ProductFilters {
  return {
    sizes: values.sizes,
    colourFamilies: values.colours,
    fits: values.fits,
    minPrice: values.minPrice,
    maxPrice: values.maxPrice,
    tryOnOnly: tryOn,
  }
}

/** Filters for `filterProducts`. `types` are applied separately (they also shape the facets). */
export function toProductFilters(query: ShopQuery): ProductFilters {
  return filtersFromValues(getFilterValues(query), query.tryOn)
}

export function getFilterValues(query: ShopQuery): FilterValues {
  const { sizes, colours, fits, minPrice, maxPrice } = query
  return { sizes, colours, fits, minPrice, maxPrice }
}

export const EMPTY_FILTERS: FilterValues = { sizes: [], colours: [], fits: [] }

/** Number of sidebar filters in use: each size, colour and fit counts, the price range counts once. */
export function countFilters(values: FilterValues): number {
  const price = values.minPrice !== undefined || values.maxPrice !== undefined ? 1 : 0
  return values.sizes.length + values.colours.length + values.fits.length + price
}

export function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
}
