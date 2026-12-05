import { Link } from 'react-router'
import { categoryLabels, type Product } from '@/data'
import { cn } from '@/lib/utils'
import { Price } from './Price'
import { ProductImage } from './ProductImage'

type ProductMiniCardProps = {
  product: Product
  /** `dark` for use on ink backgrounds (e.g. the stylist chat). */
  tone?: 'light' | 'dark'
  className?: string
}

/** Compact horizontal card: thumbnail, name, category, price. The whole card is one link. */
export function ProductMiniCard({ product, tone = 'light', className }: ProductMiniCardProps) {
  const dark = tone === 'dark'
  return (
    <Link
      to={`/product/${product.slug}`}
      className={cn(
        'flex items-center gap-3 rounded-card border p-2.5 pr-4',
        dark
          ? 'border-white/10 bg-white/5 hover:bg-white/10'
          : 'border-line bg-surface hover:border-ink',
        className,
      )}
    >
      <ProductImage
        product={product}
        decorative
        showCaption={false}
        className="w-14 shrink-0 rounded-input"
      />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className={cn('truncate text-small font-medium', dark ? 'text-canvas' : 'text-ink')}>
          {product.name}
        </span>
        <span className={cn('text-[13px]', dark ? 'text-canvas/70' : 'text-subtle')}>
          {categoryLabels[product.category]}
        </span>
        <Price product={product} tone={tone} className="text-small" />
      </span>
    </Link>
  )
}
