import { ArrowLeft, ChevronDown, ShoppingBag } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { EmptyState, OrderSummary } from '@/components/cart'
import { CheckoutForm, SummaryItems, type SummaryItem } from '@/components/checkout'
import { Button } from '@/components/ui'
import { useCart } from '@/hooks'
import { formatPrice, makeOrderNumber, type CheckoutValues } from '@/lib'
import { useStore, type Order } from '@/store'

/**
 * /checkout: a single-page fake checkout. The form is on the left; the order summary sits on
 * the right on desktop and folds into a "Show order summary" bar at the top on phones.
 */
export function CheckoutPage() {
  const { lines, totals, promo } = useCart()
  const placeOrder = useStore((s) => s.placeOrder)
  const navigate = useNavigate()

  if (lines.length === 0) {
    return (
      <div className="page-container pt-8 pb-24">
        <title>Checkout · Hue &amp; Co</title>
        <EmptyState
          as="h1"
          icon={ShoppingBag}
          title="Your bag is empty"
          className="py-16 md:py-24"
          actions={
            <Button asChild>
              <Link to="/shop/all">Browse the collection</Link>
            </Button>
          }
        >
          Add something to your bag first, then come back to check out.
        </EmptyState>
      </div>
    )
  }

  const items: SummaryItem[] = lines.map((l) => ({
    key: l.item.key,
    product: l.product,
    colour: l.colour,
    size: l.item.size,
    quantity: l.item.quantity,
    lineTotal: l.lineTotal,
  }))

  const handlePlaced = (values: CheckoutValues) => {
    const order: Order = {
      number: makeOrderNumber(),
      placedAt: new Date().toISOString(),
      email: values.email.trim(),
      firstName: values.firstName.trim(),
      shipTo: {
        name: `${values.firstName.trim()} ${values.lastName.trim()}`,
        address: values.address.trim(),
        city: values.city.trim(),
        postcode: values.postcode.trim().toUpperCase(),
        country: values.country,
      },
      // Card fields are deliberately left out.
      lines: lines.map((l) => ({
        productId: l.product.id,
        slug: l.product.slug,
        name: l.product.name,
        colour: l.colour.slug,
        colourName: l.colour.name,
        size: l.item.size,
        quantity: l.item.quantity,
        unitPrice: l.unitPrice,
      })),
      totals,
      promo,
    }
    placeOrder(order)
    navigate('/order/success')
  }

  const summary = (
    <OrderSummary totals={totals} promo={promo} header={<SummaryItems items={items} />} />
  )

  return (
    <div className="page-container pt-6 pb-24 md:pt-10">
      <title>Checkout · Hue &amp; Co</title>
      <Link
        to="/cart"
        className="inline-flex min-h-11 items-center gap-2 text-small text-subtle underline-offset-4 hover:text-ink hover:underline"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to bag
      </Link>
      <h1 className="mt-2 text-h1">Checkout</h1>

      {/* Phones and tablets: the summary folds away above the form. */}
      <details className="group mt-6 rounded-panel bg-surface lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 text-small font-medium text-ink [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2">
            <span className="group-open:hidden">Show order summary</span>
            <span className="hidden group-open:inline">Hide order summary</span>
            <ChevronDown
              aria-hidden="true"
              className="size-4 transition-transform duration-fast group-open:rotate-180 motion-reduce:transition-none"
            />
          </span>
          <span className="tabular-nums">{formatPrice(totals.total)}</span>
        </summary>
        <div className="border-t border-line">{summary}</div>
      </details>

      <div className="mt-8 grid gap-10 lg:mt-10 lg:grid-cols-12 lg:gap-6">
        <div className="min-w-0 lg:col-span-7">
          <CheckoutForm total={totals.total} onPlaced={handlePlaced} />
        </div>
        <div className="hidden lg:col-span-5 lg:block lg:pl-6 xl:col-span-4 xl:col-start-9 xl:pl-0">
          <div className="sticky top-[calc(var(--header-h)+1.5rem)]">{summary}</div>
        </div>
      </div>
    </div>
  )
}
