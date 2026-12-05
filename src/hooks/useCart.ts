import { useMemo } from 'react'
import { getTotals, resolveLines, type CartLine, type CartTotals } from '@/lib/cart'
import { useStore, type CartItem } from '@/store'

export type Cart = {
  lines: CartLine<CartItem>[]
  totals: CartTotals
  promo: string | null
}

/** The bag joined with the catalog, plus totals. Re-computes only when the cart or code changes. */
export function useCart(): Cart {
  const cart = useStore((state) => state.cart)
  const promo = useStore((state) => state.promo)
  return useMemo(() => {
    const lines = resolveLines(cart)
    return { lines, totals: getTotals(lines, promo), promo }
  }, [cart, promo])
}
