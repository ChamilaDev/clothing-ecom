import type { Product } from '@/data'
import { formatPrice, getCurrentPrice, isOnSale } from '@/lib'
import { cn } from '@/lib/utils'

type PriceProps = {
  product: Product
  /** `dark` for ink backgrounds: sale red fails contrast there, so the sale price uses canvas. */
  tone?: 'light' | 'dark'
  className?: string
}

/** Current price; on sale it shows the sale price in red followed by the struck-through original. */
export function Price({ product, tone = 'light', className }: PriceProps) {
  const dark = tone === 'dark'

  if (!isOnSale(product)) {
    return (
      <p className={cn('tabular-nums', dark ? 'text-canvas' : 'text-ink', className)}>
        {formatPrice(product.price)}
      </p>
    )
  }

  return (
    <p className={cn('flex flex-wrap items-baseline gap-x-2 tabular-nums', className)}>
      <span className={dark ? 'text-canvas' : 'text-sale'}>
        <span className="sr-only">Sale price </span>
        {formatPrice(getCurrentPrice(product))}
      </span>
      <span className={cn('line-through', dark ? 'text-canvas/60' : 'text-subtle')}>
        <span className="sr-only">was </span>
        {formatPrice(product.price)}
      </span>
    </p>
  )
}
