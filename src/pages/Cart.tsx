import { ArrowLeft, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router'
import {
  CartLineList,
  DemoNote,
  EmptyState,
  FreeShippingProgress,
  OrderSummary,
  PromoCodeForm,
  StylistSuggestion,
} from '@/components/cart'
import { ProductMiniCard } from '@/components/product'
import { Button } from '@/components/ui'
import type { Product } from '@/data'
import { useCart } from '@/hooks'
import { getProductById } from '@/lib'
import { useStore } from '@/store'
import { FEATURES } from '@/config/features'

/**
 * /cart. Items on the left, the order summary on the right (sticky on desktop); on phones the
 * summary follows the items.
 */
export function CartPage() {
  const { lines, totals, promo } = useCart()

  return (
    <div className="page-container pt-8 pb-24 md:pt-12">
      <title>Your bag · Hue &amp; Co</title>
      {lines.length === 0 ? (
        <EmptyBag />
      ) : (
        <>
          <h1 className="flex items-baseline gap-3 text-h1">
            Your bag
            <span className="font-sans text-copy font-normal text-subtle tabular-nums">
              {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
            </span>
          </h1>

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-6">
            <div className="min-w-0 lg:col-span-7">
              <FreeShippingProgress totals={totals} className="rounded-panel bg-surface p-5" />
              <h2 className="sr-only">Items</h2>
              <CartLineList lines={lines} variant="page" className="mt-4 border-b border-line" />
              {FEATURES.stylist && (
                <div className="mt-10">
                  <StylistSuggestion inBag={lines.map((l) => l.product)} />
                </div>
              )}
              <Link
                to="/shop/all"
                className="mt-6 inline-flex min-h-11 items-center gap-2 text-small font-medium text-ink underline decoration-1 underline-offset-4 hover:decoration-2"
              >
                <ArrowLeft aria-hidden="true" className="size-4" />
                Continue shopping
              </Link>
            </div>

            <div className="lg:col-span-5 lg:pl-6 xl:col-span-4 xl:col-start-9 xl:pl-0">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
                <OrderSummary totals={totals} promo={promo} promoSlot={<PromoCodeForm />}>
                  <Button asChild size="lg" className="w-full">
                    <Link to="/checkout">Checkout</Link>
                  </Button>
                  <DemoNote className="justify-center" />
                </OrderSummary>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

/** Empty bag: a way back to shopping, plus a nudge from the wishlist if there is one. */
function EmptyBag() {
  const wishlist = useStore((s) => s.wishlist)
  const saved = wishlist
    .map(getProductById)
    .filter((p): p is Product => p !== undefined)
    .slice(-4)
    .reverse()

  return (
    <>
      <EmptyState
        as="h1"
        icon={ShoppingBag}
        title="Your bag is empty"
        className="py-16 md:py-24"
        actions={
          <>
            <Button asChild>
              <Link to="/shop/new">Shop new in</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/shop/all">Browse all</Link>
            </Button>
          </>
        }
      >
        Start with the new arrivals, or browse the whole collection.
      </EmptyState>

      {saved.length > 0 && (
        <section
          aria-labelledby="from-wishlist"
          className="mx-auto max-w-3xl border-t border-line pt-10"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="from-wishlist" className="text-h4">
              From your wishlist
            </h2>
            <Link
              to="/wishlist"
              className="inline-flex min-h-11 items-center text-small font-medium underline underline-offset-4"
            >
              View all
            </Link>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {saved.map((product) => (
              <li key={product.id}>
                <ProductMiniCard product={product} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
