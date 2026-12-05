import { Badge, TryOnBadge } from '@/components/ui'
import type { Product } from '@/data'
import { formatDiscount, getDiscountPercent, isOnSale } from '@/lib'
import { FEATURES } from '@/config/features'

/**
 * The single badge a product card shows (docs/DESIGN.md: one badge at most), in priority order:
 * Try-On ready (when the AI Try-On is on), then the sale discount, then New. The sale price itself is always visible in red.
 */
export function ProductBadge({ product }: { product: Product }) {
  if (FEATURES.aiTryOn && product.tryOn) return <TryOnBadge />
  if (isOnSale(product))
    return <Badge variant="sale">{formatDiscount(getDiscountPercent(product))}</Badge>
  if (product.isNew) return <Badge variant="new">New</Badge>
  return null
}
