import type { ComponentProps } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] leading-none font-semibold tracking-[0.1em] whitespace-nowrap uppercase',
  {
    variants: {
      variant: {
        neutral: 'border border-line bg-surface text-ink',
        new: 'bg-ink text-canvas',
        sale: 'bg-sale text-white',
        ai: 'bg-ai-soft text-ai',
        soldout: 'bg-sunken text-subtle',
        success: 'bg-success text-white',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
)

type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>

function Badge({ className, variant, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props}>
      {variant === 'ai' && <Sparkles aria-hidden="true" className="size-3" />}
      {children}
    </span>
  )
}

/** Shown on products that support the AI Try-On. Shortened to "Try-On" on phones so it fits small cards. */
function TryOnBadge({ className }: { className?: string }) {
  return (
    <Badge variant="ai" className={className}>
      Try-On<span className="max-sm:hidden">&nbsp;ready</span>
    </Badge>
  )
}

export { Badge, TryOnBadge, badgeVariants }
export type { BadgeProps }
