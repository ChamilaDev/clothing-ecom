import { ShoppingBag } from 'lucide-react'
import { useEffect, useState, type RefObject } from 'react'
import { Button } from '@/components/ui'
import type { Product } from '@/data'
import type { BuyBox } from '@/hooks'
import { cn } from '@/lib/utils'
import { Price } from './Price'

type StickyBuyBarProps = {
  product: Product
  buy: BuyBox
  /** The main buttons row: the bar shows only once it has scrolled up out of view. */
  watch: RefObject<HTMLElement | null>
}

/**
 * Phones and tablets: price and Add to bag pinned to the bottom of the screen, so the main action
 * is never far away. Hidden (and inert) until the main buttons have scrolled up off the screen.
 */
export function StickyBuyBar({ product, buy, watch }: StickyBuyBarProps) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    // A scroll check rather than IntersectionObserver: a fast fling can jump straight past the
    // buttons without them ever intersecting, and the observer would then never fire.
    let frame = 0
    const update = () => {
      frame = 0
      const target = watch.current
      if (target) setShown(target.getBoundingClientRect().bottom < 0)
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [watch])

  return (
    <div
      role="region"
      aria-label="Quick add to bag"
      inert={!shown}
      aria-hidden={!shown}
      className={cn(
        'fixed inset-x-0 bottom-0 z-40 border-t border-line bg-canvas/95 backdrop-blur-md lg:hidden',
        'pb-[env(safe-area-inset-bottom)] transition-[transform,opacity] duration-base ease-enter motion-reduce:transition-opacity',
        shown ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0',
      )}
    >
      <div className="page-container flex items-center gap-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-small font-medium text-ink">{product.name}</p>
          <div className="flex items-baseline gap-2 text-small">
            <Price product={product} />
            <span className="truncate text-subtle">
              {buy.size ? `· Size ${buy.size}` : '· Pick a size'}
            </span>
          </div>
        </div>
        <Button onClick={buy.add} className="shrink-0">
          <ShoppingBag aria-hidden="true" />
          Add to bag
        </Button>
      </div>
    </div>
  )
}
