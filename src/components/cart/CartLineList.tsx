import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import type { CartLine } from '@/lib'
import { DURATION, EASE, SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'
import type { CartItem } from '@/store'
import { CartLineItem } from './CartLineItem'

type CartLineListProps = {
  lines: CartLine<CartItem>[]
  variant: 'drawer' | 'page'
  onNavigate?: () => void
  className?: string
}

/**
 * The bag's lines (drawer and /cart). A removed line fades and slides 24px right, out of the
 * flow, and the lines below glide up into the gap: transforms only, no height animation.
 * Reduced motion: the fade only.
 */
export function CartLineList({ lines, variant, onNavigate, className }: CartLineListProps) {
  const reduce = useReducedMotion()
  return (
    <ul className={cn('relative divide-y divide-line', className)}>
      <AnimatePresence initial={false} mode="popLayout">
        {lines.map((line) => (
          <motion.li
            key={line.item.key}
            layout={!reduce}
            exit={{ opacity: 0, x: reduce ? 0 : 24 }}
            transition={{
              layout: SPRING,
              opacity: { duration: DURATION.fast, ease: EASE.exit },
              x: { duration: DURATION.fast, ease: EASE.exit },
            }}
            className="bg-canvas"
          >
            <CartLineItem line={line} variant={variant} onNavigate={onNavigate} />
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
