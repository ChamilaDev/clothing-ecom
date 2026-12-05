import { RotateCcw, ShoppingBag, Sparkles, Truck } from 'lucide-react'
import type { Ref } from 'react'
import { Link } from 'react-router'
import { Badge, Button } from '@/components/ui'
import { sizeGuideFor, sizeGuides, type Colour, type Product } from '@/data'
import type { BuyBox } from '@/hooks'
import {
  formatDiscount,
  FREE_SHIPPING_FROM,
  formatPrice,
  getCategoryLabel,
  getDiscountPercent,
  isOnSale,
  type ReviewStats,
} from '@/lib'
import { AddedNotice } from './AddedNotice'
import { ColourPicker } from './ColourPicker'
import { Price } from './Price'
import { ProductAccordions } from './ProductAccordions'
import { RatingLink } from './RatingLink'
import { SizeGuideDialog } from './SizeGuideDialog'
import { SizePicker } from './SizePicker'
import { WishlistButton } from './WishlistButton'
import { FEATURES } from '@/config/features'

type ProductInfoProps = {
  product: Product
  colour: Colour
  onColourChange: (colour: Colour) => void
  buy: BuyBox
  stats: ReviewStats
  /** The size fieldset, so Add to bag can scroll to it. */
  sizeRef?: Ref<HTMLFieldSetElement>
  /** The buttons row, watched by the mobile sticky bar. */
  actionsRef?: Ref<HTMLDivElement>
}

/**
 * Name, price, rating, colour, size and the two actions. "Try it on with AI" sits beside
 * "Add to bag": blue is the only saturated colour on the site, so it stands out without
 * being bigger.
 */
export function ProductInfo({
  product,
  colour,
  onColourChange,
  buy,
  stats,
  sizeRef,
  actionsRef,
}: ProductInfoProps) {
  const tryOn = FEATURES.aiTryOn && Boolean(product.tryOn)
  const guideKind = product.sizes.length > 1 ? sizeGuideFor[product.category] : undefined
  const badge = isOnSale(product) ? (
    <Badge variant="sale">{formatDiscount(getDiscountPercent(product))}</Badge>
  ) : product.isNew ? (
    <Badge variant="new">New</Badge>
  ) : null

  return (
    <div className="flex flex-col gap-8">
      <div>
        <div className="flex min-h-6 items-center gap-3">
          <Link
            to={`/shop/${product.category}`}
            className="text-label text-subtle underline-offset-4 hover:text-ink hover:underline"
          >
            {getCategoryLabel(product.category)}
          </Link>
          {badge}
        </div>
        <h1 className="mt-3 text-h1">{product.name}</h1>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          <Price product={product} className="text-h4 font-medium" />
          <RatingLink summary={stats} />
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <ColourPicker colours={product.colours} value={colour} onChange={onColourChange} />
        <SizePicker
          ref={sizeRef}
          sizes={product.sizes}
          soldOut={product.soldOutSizes}
          value={buy.size}
          onChange={buy.setSize}
          error={buy.error}
          aside={
            guideKind && (
              <SizeGuideDialog
                table={sizeGuides[guideKind]}
                productName={product.name}
                tryOnHint={tryOn}
              />
            )
          }
        />
      </div>

      <div className="flex flex-col gap-3">
        <div
          ref={actionsRef}
          className={
            tryOn
              ? 'grid grid-cols-[1fr_auto] gap-3 sm:grid-cols-[1fr_1fr_auto]'
              : 'grid grid-cols-[1fr_auto] gap-3'
          }
        >
          {tryOn && (
            <Button asChild variant="ai" size="lg" className="col-span-2 px-5 sm:col-span-1">
              <Link to={`/try-on?product=${product.slug}`}>
                <Sparkles aria-hidden="true" />
                Try it on with AI
              </Link>
            </Button>
          )}
          <Button size="lg" onClick={buy.add} className="px-5">
            <ShoppingBag aria-hidden="true" />
            Add to bag
          </Button>
          <WishlistButton
            product={product}
            variant="outline"
            className="size-14 hover:bg-surface"
          />
        </div>
        <AddedNotice message={buy.added} />
      </div>

      <ul className="flex flex-col gap-2 text-small text-body">
        <li className="flex items-center gap-2.5">
          <Truck aria-hidden="true" className="size-4 shrink-0 text-ink" />
          Free shipping over {formatPrice(FREE_SHIPPING_FROM)}, delivered in 3–5 days
        </li>
        <li className="flex items-center gap-2.5">
          <RotateCcw aria-hidden="true" className="size-4 shrink-0 text-ink" />
          Free 30-day returns
        </li>
      </ul>

      <ProductAccordions product={product} stats={stats} />
    </div>
  )
}
