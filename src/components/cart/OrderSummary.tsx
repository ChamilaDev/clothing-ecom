import type { ReactNode } from 'react'
import { AnimatedNumber } from '@/components/motion'
import { formatPrice, type CartTotals } from '@/lib'
import { cn } from '@/lib/utils'

type OrderSummaryProps = {
  totals: CartTotals
  promo: string | null
  /** Shown above the rows, e.g. the item list on checkout. */
  header?: ReactNode
  /** Shown between the rows and the total, e.g. the promo code form. */
  promoSlot?: ReactNode
  /** Shown under the total, e.g. the Checkout button and demo note. */
  children?: ReactNode
  /** Heading level and text; the cart page uses an h2, checkout an h2 too. */
  title?: string
  className?: string
}

/** Subtotal, discount, shipping and total as a description list, in a white panel. */
export function OrderSummary({
  totals,
  promo,
  header,
  promoSlot,
  children,
  title = 'Order summary',
  className,
}: OrderSummaryProps) {
  return (
    <section aria-label={title} className={cn('rounded-panel-lg bg-surface p-5 sm:p-6', className)}>
      <h2 className="text-h4">{title}</h2>
      {header && <div className="mt-5">{header}</div>}

      <dl className="mt-5 flex flex-col gap-3 text-small">
        <Row label={`Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'})`}>
          <AnimatedNumber value={totals.subtotal} />
        </Row>
        {promo && totals.discount > 0 && (
          <Row label={`Discount (${promo})`}>
            <AnimatedNumber
              value={totals.discount}
              format={formatDiscount}
              className="text-success"
            />
          </Row>
        )}
        <Row label="Shipping">{totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}</Row>
      </dl>

      {promoSlot && <div className="mt-5">{promoSlot}</div>}

      <dl className="mt-5 flex items-baseline justify-between border-t border-line pt-5">
        <dt className="text-copy font-medium text-ink">Total</dt>
        <dd className="text-h3 font-heading text-ink tabular-nums">
          <AnimatedNumber value={totals.total} />
        </dd>
      </dl>

      {children && <div className="mt-6 flex flex-col gap-4">{children}</div>}
    </section>
  )
}

/** Discounts read as minus amounts. Module-level so AnimatedNumber's `format` stays stable. */
function formatDiscount(amount: number) {
  return `−${formatPrice(amount)}`
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-body">{label}</dt>
      <dd className="text-ink tabular-nums">{children}</dd>
    </div>
  )
}
