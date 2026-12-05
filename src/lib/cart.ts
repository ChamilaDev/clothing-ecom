import type { Colour, Product, Size } from '@/data'
import { getCurrentPrice, getProductById } from './catalog'

/*
 * Cart maths: pure functions, shared by the drawer, the cart page, checkout and the order
 * snapshot, so every screen shows the same numbers.
 */

/** Free standard shipping from this amount (after discounts). */
export const FREE_SHIPPING_FROM = 100
/** Standard shipping below the threshold. */
export const SHIPPING_FEE = 6

/** The minimal shape of a stored cart line (see the store's CartItem). */
type StoredLine = {
  key: string
  productId: string
  colour: string
  size: Size
  quantity: number
}

export type CartLine<T extends StoredLine = StoredLine> = {
  item: T
  product: Product
  colour: Colour
  unitPrice: number
  lineTotal: number
}

/**
 * Joins stored lines with the catalog. Lines whose product no longer exists are dropped, and an
 * unknown colour falls back to the product's first, so old saved carts never break the page.
 */
export function resolveLines<T extends StoredLine>(items: T[]): CartLine<T>[] {
  return items.flatMap((item) => {
    const product = getProductById(item.productId)
    const colour = product?.colours.find((c) => c.slug === item.colour) ?? product?.colours[0]
    if (!product || !colour) return []
    const unitPrice = getCurrentPrice(product)
    return [{ item, product, colour, unitPrice, lineTotal: unitPrice * item.quantity }]
  })
}

/* ---------------- Promo codes ---------------- */

type Promo = { percent: number; firstOrderOnly: boolean; label: string }

export const PROMOS: Record<string, Promo> = {
  HUE10: { percent: 10, firstOrderOnly: true, label: '10% off your first order' },
}

export type PromoCheck = { ok: true; code: string } | { ok: false; error: string }

/** Validates a typed code (case and spaces ignored). */
export function checkPromo(input: string, ordersPlaced: number): PromoCheck {
  const code = input.trim().toUpperCase()
  if (!code) return { ok: false, error: 'Enter a promo code.' }
  const promo = PROMOS[code]
  if (!promo) return { ok: false, error: 'That code isn’t valid. Try HUE10.' }
  if (promo.firstOrderOnly && ordersPlaced > 0) {
    return { ok: false, error: `${code} is for your first order only.` }
  }
  return { ok: true, code }
}

/* ---------------- Totals ---------------- */

export type CartTotals = {
  itemCount: number
  subtotal: number
  /** Positive amount taken off, 0 without a code. */
  discount: number
  shipping: number
  total: number
  /** How much more to spend for free shipping; 0 once unlocked. */
  toFreeShipping: number
}

const roundCents = (n: number) => Math.round(n * 100) / 100

export function getTotals(lines: CartLine[], promoCode: string | null): CartTotals {
  const itemCount = lines.reduce((n, l) => n + l.item.quantity, 0)
  const subtotal = roundCents(lines.reduce((sum, l) => sum + l.lineTotal, 0))
  const promo = promoCode ? PROMOS[promoCode] : undefined
  const discount = promo ? roundCents((subtotal * promo.percent) / 100) : 0
  const afterDiscount = roundCents(subtotal - discount)
  const free = afterDiscount >= FREE_SHIPPING_FROM
  const shipping = itemCount === 0 || free ? 0 : SHIPPING_FEE
  return {
    itemCount,
    subtotal,
    discount,
    shipping,
    total: roundCents(afterDiscount + shipping),
    toFreeShipping: free ? 0 : roundCents(FREE_SHIPPING_FROM - afterDiscount),
  }
}

/** "HUE-7K3Q9X": letters and digits without look-alikes (no 0/O, 1/I). */
export function makeOrderNumber(random: () => number = Math.random): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let id = ''
  for (let i = 0; i < 6; i++) id += alphabet[Math.floor(random() * alphabet.length)]
  return `HUE-${id}`
}
