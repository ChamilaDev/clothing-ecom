import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

type SectionHeaderProps = {
  /** Id for the heading, referenced by the section's aria-labelledby. */
  id: string
  eyebrow?: ReactNode
  title: string
  description?: string
  action?: { label: string; to: string }
  className?: string
}

/** Eyebrow label, h2 and an optional "view all" link aligned to the right on wider screens. */
export function SectionHeader({
  id,
  eyebrow,
  title,
  description,
  action,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        'mb-8 flex flex-col gap-4 md:mb-12 md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-3 text-label text-subtle">{eyebrow}</p>}
        <h2 id={id} className="text-h1">
          {title}
        </h2>
        {description && <p className="mt-4 max-w-prose text-lead">{description}</p>}
      </div>
      {action && (
        <Link
          to={action.to}
          className="group inline-flex min-h-11 shrink-0 items-center gap-2 self-start text-small font-medium text-ink underline decoration-1 underline-offset-4 hover:decoration-2 md:self-auto"
        >
          {action.label}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-fast group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      )}
    </div>
  )
}
