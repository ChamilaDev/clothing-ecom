import { Heart } from 'lucide-react'
import { IconButton } from '@/components/ui'
import type { Product } from '@/data'
import { cn } from '@/lib/utils'
import { useIsWishlisted, useStore } from '@/store'

type WishlistButtonProps = {
  product: Product
  /** `outline` for the product page; the cards use the default ghost style. */
  variant?: 'ghost' | 'outline'
  className?: string
}

/** Heart toggle, saved to the persisted store. `aria-pressed` tells screen readers the state. */
export function WishlistButton({ product, variant = 'ghost', className }: WishlistButtonProps) {
  const saved = useIsWishlisted(product.id)
  const toggleWishlist = useStore((state) => state.toggleWishlist)

  return (
    <IconButton
      label={`Save ${product.name} to wishlist`}
      aria-pressed={saved}
      onClick={() => toggleWishlist(product.id)}
      variant={variant}
      className={cn(variant === 'ghost' && 'hover:bg-surface/70', className)}
    >
      <Heart aria-hidden="true" className={cn(saved && 'fill-current')} />
    </IconButton>
  )
}
