import { CircleCheck, Truck } from 'lucide-react'
import { FREE_SHIPPING_FROM, SHIPPING_FEE, formatPrice, type CartTotals } from '@/lib'
import { cn } from '@/lib/utils'

/** "You're $24 away from free shipping" with a thin bar; turns into a confirmation once unlocked. */
export function FreeShippingProgress({
  totals,
  className,
}: {
  totals: CartTotals
  className?: string
}) {
  if (totals.itemCount === 0) return null
  const unlocked = totals.toFreeShipping === 0
  const progress = Math.min(1, (FREE_SHIPPING_FROM - totals.toFreeShipping) / FREE_SHIPPING_FROM)

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <p aria-live="polite" className="flex items-center gap-2 text-small text-ink">
        {unlocked ? (
          <>
            <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
            <span>
              <span className="font-medium">Free shipping unlocked.</span> Nice.
            </span>
          </>
        ) : (
          <>
            <Truck aria-hidden="true" className="size-4 shrink-0" />
            <span>
              You’re <span className="font-medium">{formatPrice(totals.toFreeShipping)}</span> away
              from free shipping
              <span className="text-subtle"> (otherwise {formatPrice(SHIPPING_FEE)})</span>
            </span>
          </>
        )}
      </p>
      <div aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-line">
        <div
          className={cn(
            'h-full origin-left transition-transform duration-slow ease-enter motion-reduce:transition-none',
            unlocked ? 'bg-success' : 'bg-ink',
          )}
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  )
}
