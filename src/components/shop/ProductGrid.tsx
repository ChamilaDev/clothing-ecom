import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef } from 'react'
import { ProductCard } from '@/components/product'
import type { ColourFamily, Product } from '@/data'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { DURATION, EASE, SPRING } from '@/lib/motion'
import { LoadMore } from './LoadMore'

type ProductGridProps = {
  /** Products currently visible. */
  products: Product[]
  /** Total matching products. */
  total: number
  /** Active colour filter, so each card shows a matching colour. */
  colours?: ColourFamily[]
  onLoadMore: () => void
}

/**
 * 2 columns on phones and tablets, 3 next to the desktop sidebar. After "Load more", focus moves
 * to the first new card so keyboard and screen-reader users continue where the new items start.
 *
 * When filters or sort change, cards that stay glide to their new place (Motion layout, on a
 * spring); cards that leave fade and shrink slightly, new ones fade in. Reduced motion: fades
 * only.
 */
export function ProductGrid({ products, total, colours, onLoadMore }: ProductGridProps) {
  const listRef = useRef<HTMLUListElement>(null)
  const focusFrom = useRef<number | null>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const from = focusFrom.current
    if (from === null || products.length <= from) return
    focusFrom.current = null
    listRef.current?.children[from]?.querySelector<HTMLAnchorElement>('h2 a, h3 a')?.focus()
  }, [products.length])

  return (
    <>
      <ul
        ref={listRef}
        className="relative grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-3"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {products.map((product, i) => (
            <motion.li
              key={product.id}
              layout={!reduce}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.96 }}
              transition={{
                layout: SPRING,
                opacity: { duration: DURATION.base, ease: EASE.enter },
                scale: { duration: DURATION.fast, ease: EASE.exit },
              }}
            >
              <ProductCard product={product} priority={i < 3} showTryOn preferColours={colours} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <LoadMore
        shown={products.length}
        total={total}
        onLoadMore={() => {
          focusFrom.current = products.length
          onLoadMore()
        }}
      />
    </>
  )
}
