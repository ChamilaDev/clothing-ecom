import { PackageSearch } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { EmptyState, OrderSummary } from '@/components/cart'
import { SuccessCheck, SummaryItems, type SummaryItem } from '@/components/checkout'
import { Button } from '@/components/ui'
import { formatDate, getProductById } from '@/lib'
import { useStore, type Order } from '@/store'

/**
 * /order/success. Shows the last order (saved in the store, so a reload keeps it) and empties
 * the bag once it is on screen. The check mark draws itself (SuccessCheck).
 */
export function OrderSuccessPage() {
  const order = useStore((s) => s.lastOrder)
  const completeOrder = useStore((s) => s.completeOrder)

  useEffect(() => {
    completeOrder()
  }, [completeOrder])

  return (
    <div className="page-container pt-10 pb-24 md:pt-16">
      <title>Order confirmed · Hue &amp; Co</title>
      {order ? <Confirmation order={order} /> : <NoOrder />}
    </div>
  )
}

function Confirmation({ order }: { order: Order }) {
  const items: SummaryItem[] = order.lines.flatMap((line) => {
    const product = getProductById(line.productId)
    const colour = product?.colours.find((c) => c.slug === line.colour) ?? product?.colours[0]
    if (!product || !colour) return []
    return [
      {
        key: `${line.productId}:${line.colour}:${line.size}`,
        product,
        colour,
        size: line.size,
        quantity: line.quantity,
        lineTotal: line.unitPrice * line.quantity,
      },
    ]
  })

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex flex-col items-center text-center">
        <SuccessCheck />
        <p className="mt-6 text-label text-subtle">Order confirmed</p>
        <h1 className="mt-3 text-h1">Thank you, {order.firstName}.</h1>
        <p className="mt-4 max-w-md text-lead">
          Your order <span className="font-medium whitespace-nowrap text-ink">{order.number}</span>{' '}
          is in. This is a demo, so nothing was charged and nothing will ship.
        </p>
      </div>

      <dl className="mt-10 grid gap-6 rounded-panel-lg border border-line p-5 text-small sm:grid-cols-3 sm:p-6">
        <div>
          <dt className="text-label text-subtle">Order number</dt>
          <dd className="mt-2 font-medium text-ink">{order.number}</dd>
        </div>
        <div>
          <dt className="text-label text-subtle">Placed</dt>
          <dd className="mt-2 text-ink">{formatDate(order.placedAt.slice(0, 10))}</dd>
        </div>
        <div>
          <dt className="text-label text-subtle">Confirmation to</dt>
          <dd className="mt-2 break-words text-ink">{order.email}</dd>
        </div>
        <div className="sm:col-span-3">
          <dt className="text-label text-subtle">Shipping to</dt>
          <dd className="mt-2 text-ink">
            {order.shipTo.name}, {order.shipTo.address}, {order.shipTo.city} {order.shipTo.postcode}
            , {order.shipTo.country}
          </dd>
        </div>
      </dl>

      <OrderSummary
        title="Your order"
        totals={order.totals}
        promo={order.promo}
        header={<SummaryItems items={items} />}
        className="mt-6"
      />

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild size="lg">
          <Link to="/shop/new">Continue shopping</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link to="/wishlist">View your wishlist</Link>
        </Button>
      </div>
    </div>
  )
}

function NoOrder() {
  return (
    <EmptyState
      as="h1"
      icon={PackageSearch}
      title="No recent order"
      className="py-16 md:py-24"
      actions={
        <Button asChild>
          <Link to="/shop/all">Browse the collection</Link>
        </Button>
      }
    >
      Orders you place in this browser show up here right after checkout.
    </EmptyState>
  )
}
