import { Sparkles } from 'lucide-react'
import { useRef, type MouseEvent } from 'react'
import { Link } from 'react-router'
import type { ColourFamily, Product } from '@/data'
import { FLIGHT_SKIP, startOpenFlight } from '@/lib/flight'
import { cn } from '@/lib/utils'
import { ColourDots } from './ColourDots'
import { Price } from './Price'
import { ProductBadge } from './ProductBadge'
import { ProductImage } from './ProductImage'
import { WishlistButton } from './WishlistButton'
import { FEATURES } from '@/config/features'

type ProductCardProps = {
  product: Product
  /** Load the image eagerly (first row above the fold). */
  priority?: boolean
  /** Heading level for the product name, to fit the page outline. */
  headingLevel?: 'h2' | 'h3'
  /**
   * "Try it on" pill on the image for try-on-ready products: slides up on hover or keyboard
   * focus; always shown on touch screens.
   */
  showTryOn?: boolean
  /** Show the first colour in one of these families instead of the lead colour (active colour filter). */
  preferColours?: ColourFamily[]
  className?: string
}

/**
 * Catalog card: 4:5 image, one badge, wishlist heart, name, price and colour dots.
 * No box or shadow (docs/DESIGN.md §5). The name link is stretched over the whole card, so the
 * card has a single main link plus the heart button (and, with `showTryOn`, a Try it on link).
 *
 * Hover (devices that can hover): the second photo fades in, the image lifts 4px and the
 * Try it on pill slides up. Opening the card grows its image into the product gallery
 * (lib/flight). Reduced motion: no lift, slide or flight; the photo crossfade stays.
 */
export function ProductCard({
  product,
  priority = false,
  headingLevel: Heading = 'h3',
  showTryOn = false,
  preferColours,
  className,
}: ProductCardProps) {
  const match = preferColours?.length
    ? product.colours.find((c) => preferColours.includes(c.family))
    : undefined
  const colour = match ?? product.colours[0]
  const href = `/product/${product.slug}${match && match !== product.colours[0] ? `?colour=${match.slug}` : ''}`
  // Second photo for hover: worn if there is one, else the back.
  const second = colour?.images[3] ? 3 : colour?.images[1] ? 1 : null
  const imageRef = useRef<HTMLDivElement>(null)

  const onOpen = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return
    startOpenFlight(product.slug, imageRef.current)
  }

  return (
    <article className={cn('group relative flex flex-col gap-3', className)}>
      <div className="relative transition-transform duration-base ease-enter motion-safe:[@media(hover:hover)]:group-hover:-translate-y-1">
        <div ref={imageRef} className="relative overflow-hidden rounded-card">
          <ProductImage
            product={product}
            colour={colour}
            loading={priority ? 'eager' : 'lazy'}
            sizes="(min-width: 1024px) 25vw, 50vw"
          />
          {second !== null && (
            <div
              {...{ [FLIGHT_SKIP]: '' }}
              className="absolute inset-0 hidden opacity-0 transition-opacity duration-base ease-enter [@media(hover:hover)]:block [@media(hover:hover)]:group-hover:opacity-100"
            >
              <ProductImage
                product={product}
                colour={colour}
                index={second}
                viewLabel={second === 3 ? 'Worn' : 'Back'}
                sizes="(min-width: 1024px) 25vw, 50vw"
                decorative
              />
            </div>
          )}
          {FEATURES.aiTryOn && showTryOn && product.tryOn && (
            // Above the stretched name link (z-10) so both stay clickable; 44px hit area via ::after.
            <Link
              {...{ [FLIGHT_SKIP]: '' }}
              to={`/try-on?product=${product.slug}`}
              aria-label={`Try on the ${product.name} with AI`}
              className={cn(
                'absolute right-3 bottom-3 z-10 inline-flex h-9 items-center gap-1.5 rounded-full bg-ai px-3.5 text-small font-medium text-white hover:bg-ai-strong',
                'after:absolute after:-inset-1 after:content-[""]',
                'transition-[transform,translate,opacity] duration-base ease-enter',
                '[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:opacity-100',
                'motion-safe:[@media(hover:hover)]:translate-y-2 motion-safe:[@media(hover:hover)]:group-focus-within:translate-y-0 motion-safe:[@media(hover:hover)]:group-hover:translate-y-0',
              )}
            >
              <Sparkles aria-hidden="true" className="size-4" />
              Try it on
            </Link>
          )}
        </div>
        <div className="pointer-events-none absolute top-3 right-12 left-3">
          <ProductBadge product={product} />
        </div>
        <WishlistButton product={product} className="absolute top-1.5 right-1.5 z-10" />
      </div>

      <div className="flex flex-col gap-1.5">
        <Heading className="font-sans text-small font-medium text-ink">
          <Link
            to={href}
            onClick={onOpen}
            className="underline-offset-4 group-hover:underline after:absolute after:inset-0 after:content-['']"
          >
            {product.name}
          </Link>
        </Heading>
        <Price product={product} className="text-small" />
        <ColourDots colours={product.colours} className="mt-0.5" />
      </div>
    </article>
  )
}
