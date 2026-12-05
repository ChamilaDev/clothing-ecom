import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type EmptyStateProps = {
  icon: LucideIcon
  title: string
  children?: ReactNode
  /** Buttons or links. */
  actions?: ReactNode
  /** Heading level: h1 when it is the whole page, h2 inside a section or the drawer. */
  as?: 'h1' | 'h2'
  className?: string
}

/** Icon in a circle, a short headline, one line of copy and a way back to shopping. */
export function EmptyState({
  icon: Icon,
  title,
  children,
  actions,
  as: Heading = 'h2',
  className,
}: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-12 text-center', className)}>
      <span className="flex size-14 items-center justify-center rounded-full bg-sunken text-ink">
        <Icon aria-hidden="true" className="size-6" strokeWidth={1.5} />
      </span>
      <Heading className={cn('mt-5', Heading === 'h1' ? 'text-h2' : 'text-h3')}>{title}</Heading>
      {children && <div className="mt-2 max-w-sm text-copy text-body">{children}</div>}
      {actions && <div className="mt-7 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  )
}
