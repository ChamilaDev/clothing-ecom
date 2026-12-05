import type { ComponentProps, ReactNode } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { motion } from 'motion/react'
import { Link, type LinkProps } from 'react-router'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { EASE } from '@/lib/motion'
import { cn } from '@/lib/utils'

const iconButtonVariants = cva(
  [
    'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink',
    'pressable',
    'disabled:pointer-events-none disabled:opacity-40',
    '[&_svg]:pointer-events-none [&_svg]:size-5',
  ],
  {
    variants: {
      variant: {
        ghost: 'hover:bg-sunken',
        outline: 'border border-line bg-surface hover:border-ink',
        solid: 'bg-ink text-canvas hover:bg-ink-soft',
      },
    },
    defaultVariants: { variant: 'ghost' },
  },
)

type IconBaseProps = VariantProps<typeof iconButtonVariants> & {
  /** Accessible name. Required because the button has no visible text. */
  label: string
  /** Optional number shown in a small badge (e.g. cart items). The badge hides at 0. */
  count?: number
  /** Change this number to make the badge bump once (e.g. when something lands in the bag). */
  bump?: number
  children: ReactNode
}

function CountBadge({ count, bump = 0 }: { count: number; bump?: number }) {
  const reduce = useReducedMotion()
  if (count <= 0) return null
  return (
    // Keyed by `bump`: each new value remounts the badge and plays the bump once.
    <motion.span
      key={bump}
      data-bump={bump}
      animate={bump && !reduce ? { scale: [1, 1.35, 1] } : undefined}
      transition={{ duration: 0.45, ease: EASE.enter }}
      aria-hidden="true"
      className="absolute top-0.5 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-ink px-1 text-[10px] leading-none font-semibold text-canvas tabular-nums ring-2 ring-canvas"
    >
      {count > 99 ? '99+' : count}
    </motion.span>
  )
}

/** The accessible name includes the count, e.g. "Cart, 2 items". */
function withCount(label: string, count?: number) {
  if (count === undefined) return label
  return `${label}, ${count} ${count === 1 ? 'item' : 'items'}`
}

type IconButtonProps = IconBaseProps & Omit<ComponentProps<'button'>, 'children'>

function IconButton({
  label,
  count,
  bump,
  variant,
  className,
  children,
  type = 'button',
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={withCount(label, count)}
      className={cn(iconButtonVariants({ variant }), className)}
      {...props}
    >
      {children}
      {count !== undefined && <CountBadge count={count} bump={bump} />}
    </button>
  )
}

type IconLinkProps = IconBaseProps & Omit<LinkProps, 'children'>

function IconLink({ label, count, variant, className, children, ...props }: IconLinkProps) {
  return (
    <Link
      aria-label={withCount(label, count)}
      className={cn(iconButtonVariants({ variant }), className)}
      {...props}
    >
      {children}
      {count !== undefined && <CountBadge count={count} />}
    </Link>
  )
}

export { IconButton, IconLink, iconButtonVariants }
export type { IconButtonProps, IconLinkProps }
