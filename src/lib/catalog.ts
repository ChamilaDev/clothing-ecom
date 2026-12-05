import {
  CATEGORIES,
  VIRTUAL_CATEGORIES,
  categoryLabels,
  demoModels,
  looks,
  products,
  reviews,
  type Category,
  type DemoModel,
  type FitFeedback,
  type Look,
  type Product,
  type Rating,
  type Review,
  type ShopCategory,
} from '@/data'

/* ---------------- Lookups ---------------- */

const bySlug = new Map(products.map((p) => [p.slug, p]))
const byId = new Map(products.map((p) => [p.id, p]))

export function getProductBySlug(slug: string): Product | undefined {
  return bySlug.get(slug)
}

export function getProductById(id: string): Product | undefined {
  return byId.get(id)
}

/* ---------------- Categories ---------------- */

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value)
}

export function isShopCategory(value: string): value is ShopCategory {
  return isCategory(value) || (VIRTUAL_CATEGORIES as readonly string[]).includes(value)
}

const virtualLabels: Record<(typeof VIRTUAL_CATEGORIES)[number], string> = {
  all: 'All products',
  new: 'New in',
  clothing: 'Clothing',
  sale: 'Sale',
}

export function getCategoryLabel(category: ShopCategory): string {
  return isCategory(category) ? categoryLabels[category] : virtualLabels[category]
}

/**
 * Products for a `/shop/:category` param. Besides the real categories it understands
 * `all`, `new`, `clothing` (everything except shoes and accessories) and `sale`.
 * Unknown values return an empty list.
 */
export function getByCategory(category: string): Product[] {
  if (!isShopCategory(category)) return []
  switch (category) {
    case 'all':
      return products
    case 'new':
      return products.filter((p) => p.isNew)
    case 'clothing':
      return products.filter((p) => p.category !== 'shoes' && p.category !== 'accessories')
    case 'sale':
      return products.filter(isOnSale)
    default:
      return products.filter((p) => p.category === category)
  }
}

/* ---------------- Pricing ---------------- */

export function isOnSale(product: Product): boolean {
  return product.salePrice !== undefined && product.salePrice < product.price
}

/** What the shopper pays: the sale price when there is one. */
export function getCurrentPrice(product: Product): number {
  return isOnSale(product) ? (product.salePrice ?? product.price) : product.price
}

/** Whole-number discount, e.g. 29 for $55 → $39. 0 when not on sale. */
export function getDiscountPercent(product: Product): number {
  if (!isOnSale(product)) return 0
  return Math.round((1 - getCurrentPrice(product) / product.price) * 100)
}

/* ---------------- Reviews ---------------- */

export function getReviewsFor(productId: string): Review[] {
  return reviews
    .filter((r) => r.productId === productId)
    .sort((a, b) => b.date.localeCompare(a.date))
}

export type RatingSummary = { average: number; count: number }

/** Average rated to one decimal. `count` is 0 when there are no reviews. */
export function getRatingSummary(productId: string): RatingSummary {
  const list = reviews.filter((r) => r.productId === productId)
  if (list.length === 0) return { average: 0, count: 0 }
  const total = list.reduce((sum, r) => sum + r.rating, 0)
  return { average: Math.round((total / list.length) * 10) / 10, count: list.length }
}

export type ReviewStats = RatingSummary & {
  /** Number of reviews per star rating, 5 first. */
  distribution: { rating: Rating; count: number }[]
  /** The most common fit feedback, if any reviewer gave one, and how many said it. */
  fit?: { verdict: FitFeedback; count: number; of: number }
}

/** Everything the reviews summary needs: average, star breakdown and the fit verdict. */
export function getReviewStats(productId: string): ReviewStats {
  const list = reviews.filter((r) => r.productId === productId)
  const distribution = ([5, 4, 3, 2, 1] as const).map((rating) => ({
    rating,
    count: list.filter((r) => r.rating === rating).length,
  }))

  const fitVotes = new Map<FitFeedback, number>()
  for (const r of list) if (r.fit) fitVotes.set(r.fit, (fitVotes.get(r.fit) ?? 0) + 1)
  const of = [...fitVotes.values()].reduce((a, b) => a + b, 0)
  const top = [...fitVotes.entries()].sort((a, b) => b[1] - a[1])[0]

  return {
    ...getRatingSummary(productId),
    distribution,
    ...(top && { fit: { verdict: top[0], count: top[1], of } }),
  }
}

export const FIT_FEEDBACK_LABELS: Record<FitFeedback, string> = {
  'runs-small': 'Runs small',
  'true-to-size': 'True to size',
  'runs-large': 'Runs large',
}

/* ---------------- Related products ---------------- */

/** Products sharing the most tags, preferring a different category ("complete the look"). */
export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const tags = new Set(product.tags)
  return products
    .filter((p) => p.id !== product.id)
    .map((p) => ({
      p,
      score: p.tags.filter((t) => tags.has(t)).length + (p.category !== product.category ? 1 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ p }) => p)
}

/* ---------------- Try-on ---------------- */

export function getTryOnProducts(): Product[] {
  return products.filter((p) => p.tryOn)
}

export function getDemoModel(id: string): DemoModel | undefined {
  return demoModels.find((m) => m.id === id)
}

/** The pre-made result for a demo model wearing a product, if one exists. */
const lookById = new Map(looks.map((l) => [l.id, l]))

export function getLookById(id: string): Look | undefined {
  return lookById.get(id)
}

export function getLook(modelId: string, productId: string): Look | undefined {
  return looks.find((l) => l.modelId === modelId && l.productId === productId)
}
