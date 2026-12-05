import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  [
    'relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full',
    'font-medium whitespace-nowrap select-none',
    // Press: scale 0.97 while held (index.css `pressable`, off for reduced motion).
    'pressable',
    'disabled:pointer-events-none disabled:opacity-40 aria-disabled:pointer-events-none aria-disabled:opacity-40',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:size-4.5',
  ],
  {
    variants: {
      variant: {
        primary: 'bg-ink text-canvas hover:bg-ink-soft',
        ai: [
          'bg-ai text-white hover:bg-ai-strong',
          // Soft shimmer sweep on hover: transform only, removed for reduced motion.
          'after:pointer-events-none after:absolute after:inset-0 after:-translate-x-full',
          'after:bg-linear-to-r after:from-transparent after:via-white/25 after:to-transparent',
          'hover:after:animate-shimmer motion-reduce:after:hidden',
        ],
        outline: 'border border-ink bg-transparent text-ink hover:bg-ink hover:text-canvas',
        ghost: 'bg-transparent text-ink hover:bg-sunken',
        link: 'rounded-none text-ink underline decoration-1 underline-offset-4 hover:decoration-2',
      },
      size: {
        sm: 'h-11 px-5 text-small',
        md: 'h-12 px-6 text-small',
        lg: 'h-14 px-8 text-copy',
      },
    },
    compoundVariants: [{ variant: 'link', className: 'h-auto min-h-11 px-0' }],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    /** Render the child element (e.g. a router `<Link>`) with button styles. */
    asChild?: boolean
  }

function Button({ className, variant, size, asChild = false, type, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button'
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? 'primary'}
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
