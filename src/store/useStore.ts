import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Size } from '@/data'
import { checkPromo, type CartTotals, type PromoCheck } from '@/lib/cart'

/*
 * The one app store, persisted to localStorage under `tint-store` (see CLAUDE.md):
 * wishlist and saved looks, cart and promo code, and the last order (so the success page
 * survives a reload). Checkout saves the order; the success page then empties the bag. The drawer's open state is UI only and is not saved.
 * Card details never enter the store.
 */

/* ---------------- Wishlist ---------------- */

type WishlistSlice = {
  /** Product ids, most recently added last. */
  wishlist: string[]
  toggleWishlist: (productId: string) => void
  /** Look ids (see looks.ts), most recently saved last. */
  savedLooks: string[]
  toggleSavedLook: (lookId: string) => void
}

/* ---------------- Cart ---------------- */

export type CartItem = {
  /** `${productId}:${colour}:${size}`, so the same product in another colour or size is its own line. */
  key: string
  productId: string
  /** Colour slug. */
  colour: string
  size: Size
  quantity: number
}

export type AddToBagInput = Pick<CartItem, 'productId' | 'colour' | 'size'> & { quantity?: number }

/** Highest quantity of one line, like most stores. */
export const MAX_QUANTITY = 10

type CartSlice = {
  /** Lines in the order they were first added. */
  cart: CartItem[]
  /** Adds a line, or raises the quantity of a matching one (capped at MAX_QUANTITY). */
  addToBag: (item: AddToBagInput) => void
  /** Sets a line's quantity, clamped to 1–MAX_QUANTITY. */
  setQuantity: (key: string, quantity: number) => void
  removeFromBag: (key: string) => void
  /** Removes the line and saves the product to the wishlist. */
  moveToWishlist: (key: string) => void
  /** Applied promo code, e.g. "HUE10". */
  promo: string | null
  /** Validates and applies a code; returns the reason when it is refused. */
  applyPromo: (input: string) => PromoCheck
  removePromo: () => void
}

/* ---------------- Orders ---------------- */

export type OrderLine = {
  productId: string
  slug: string
  name: string
  colour: string
  colourName: string
  size: Size
  quantity: number
  unitPrice: number
}

export type Order = {
  number: string
  /** ISO timestamp. */
  placedAt: string
  email: string
  firstName: string
  shipTo: { name: string; address: string; city: string; postcode: string; country: string }
  lines: OrderLine[]
  totals: CartTotals
  promo: string | null
}

type OrderSlice = {
  /** Orders placed in this browser; HUE10 only works while this is 0. */
  ordersPlaced: number
  lastOrder: Order | null
  /** True from placing an order until the success page has emptied the bag. */
  orderPending: boolean
  /** Saves the order snapshot (checkout). The bag empties on the success page. */
  placeOrder: (order: Order) => void
  /** Empties the bag and clears the promo code once the success page shows (safe to repeat). */
  completeOrder: () => void
}

/* ---------------- UI (not persisted) ---------------- */

type UiSlice = {
  cartOpen: boolean
  setCartOpen: (open: boolean) => void
}

export type StoreState = WishlistSlice & CartSlice & OrderSlice & UiSlice

export const cartKey = ({ productId, colour, size }: Omit<AddToBagInput, 'quantity'>) =>
  `${productId}:${colour}:${size}`

const clampQuantity = (n: number) => Math.min(MAX_QUANTITY, Math.max(1, Math.round(n)))
const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((v) => v !== id) : [...list, id]

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      wishlist: [],
      toggleWishlist: (productId) =>
        set((state) => ({ wishlist: toggle(state.wishlist, productId) })),
      savedLooks: [],
      toggleSavedLook: (lookId) =>
        set((state) => ({ savedLooks: toggle(state.savedLooks, lookId) })),

      cart: [],
      addToBag: ({ quantity = 1, ...item }) =>
        set((state) => {
          const key = cartKey(item)
          const existing = state.cart.find((line) => line.key === key)
          if (!existing) {
            return { cart: [...state.cart, { ...item, key, quantity: clampQuantity(quantity) }] }
          }
          return {
            cart: state.cart.map((line) =>
              line.key === key
                ? { ...line, quantity: clampQuantity(line.quantity + quantity) }
                : line,
            ),
          }
        }),
      setQuantity: (key, quantity) =>
        set((state) => ({
          cart: state.cart.map((line) =>
            line.key === key ? { ...line, quantity: clampQuantity(quantity) } : line,
          ),
        })),
      removeFromBag: (key) =>
        set((state) => ({ cart: state.cart.filter((line) => line.key !== key) })),
      moveToWishlist: (key) =>
        set((state) => {
          const line = state.cart.find((l) => l.key === key)
          if (!line) return {}
          return {
            cart: state.cart.filter((l) => l.key !== key),
            wishlist: state.wishlist.includes(line.productId)
              ? state.wishlist
              : [...state.wishlist, line.productId],
          }
        }),

      promo: null,
      applyPromo: (input) => {
        const result = checkPromo(input, get().ordersPlaced)
        if (result.ok) set({ promo: result.code })
        return result
      },
      removePromo: () => set({ promo: null }),

      ordersPlaced: 0,
      lastOrder: null,
      orderPending: false,
      placeOrder: (order) =>
        set((state) => ({
          lastOrder: order,
          ordersPlaced: state.ordersPlaced + 1,
          orderPending: true,
        })),
      completeOrder: () =>
        set((state) => (state.orderPending ? { cart: [], promo: null, orderPending: false } : {})),

      cartOpen: false,
      setCartOpen: (open) => set({ cartOpen: open }),
    }),
    {
      name: 'tint-store',
      version: 1,
      // Older saves lack the newer keys; the default shallow merge keeps their initial values.
      partialize: ({
        wishlist,
        savedLooks,
        cart,
        promo,
        ordersPlaced,
        lastOrder,
        orderPending,
      }) => ({ wishlist, savedLooks, cart, promo, ordersPlaced, lastOrder, orderPending }),
    },
  ),
)

/** Re-renders only when this one product's wishlist state changes. */
export function useIsWishlisted(productId: string): boolean {
  return useStore((state) => state.wishlist.includes(productId))
}

export function useIsLookSaved(lookId: string): boolean {
  return useStore((state) => state.savedLooks.includes(lookId))
}
