import { ProductImage } from '@/components/product'
import type { Colour, Product, Size } from '@/data'
import { formatPrice } from '@/lib'

export type SummaryItem = {
  key: string
  product: Product
  colour: Colour
  size: Size
  quantity: number
  lineTotal: number
}

/** Compact item rows for checkout and the order confirmation: thumbnail with count, name, price. */
export function SummaryItems({ items }: { items: SummaryItem[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {items.map((item) => (
        <li key={item.key} className="flex items-center gap-4">
          <div className="relative w-14 shrink-0">
            <ProductImage
              product={item.product}
              colour={item.colour}
              showCaption={false}
              decorative
              className="rounded-input"
            />
            <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[11px] leading-none font-semibold text-canvas tabular-nums">
              <span className="sr-only">Quantity </span>
              {item.quantity}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-small font-medium text-ink">{item.product.name}</p>
            <p className="text-[13px] text-subtle">
              {item.colour.name} · Size {item.size}
            </p>
          </div>
          <p className="text-small text-ink tabular-nums">{formatPrice(item.lineTotal)}</p>
        </li>
      ))}
    </ul>
  )
}
