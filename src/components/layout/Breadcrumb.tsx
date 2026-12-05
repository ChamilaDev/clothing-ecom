import { Link } from 'react-router'
import { cn } from '@/lib/utils'

export type Crumb = {
  label: string
  /** Omit for the current page (always the last crumb). */
  to?: string
}

type BreadcrumbProps = {
  items: Crumb[]
  /** Hide the current page below 768px, e.g. when the h1 right below already names it. */
  hideCurrentOnMobile?: boolean
  className?: string
}

export function Breadcrumb({ items, hideCurrentOnMobile = false, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('text-small', className)}>
      <ol className="flex flex-wrap items-center gap-x-2">
        {items.map((item, i) => {
          const last = i === items.length - 1
          return (
            <li
              key={`${item.label}-${i}`}
              className={cn(
                'flex items-center gap-2',
                last && hideCurrentOnMobile && 'max-md:hidden',
              )}
            >
              {/* Separator before each crumb but the first, so hiding a crumb hides its slash. */}
              {i > 0 && (
                <span aria-hidden="true" className="text-line">
                  /
                </span>
              )}
              {item.to && !last ? (
                <Link
                  to={item.to}
                  className="inline-flex min-h-11 items-center text-subtle underline-offset-4 hover:text-ink hover:underline"
                >
                  {item.label}
                </Link>
              ) : (
                <span aria-current="page" className="inline-flex min-h-11 items-center text-ink">
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
