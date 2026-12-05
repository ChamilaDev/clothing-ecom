import { X } from 'lucide-react'
import type { ShopQuery } from '@/lib/shopParams'
import { cn } from '@/lib/utils'
import { getChips } from './chips'

type ActiveFiltersProps = {
  query: ShopQuery
  bounds: { min: number; max: number }
  onRemove: (update: (latest: ShopQuery) => Partial<ShopQuery>) => void
  onClearAll: () => void
  className?: string
}

export function ActiveFilters({
  query,
  bounds,
  onRemove,
  onClearAll,
  className,
}: ActiveFiltersProps) {
  const chips = getChips(query, bounds)
  if (chips.length === 0) return null

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <h2 className="sr-only">Active filters</h2>
      <ul className="contents">
        {chips.map((chip) => (
          <li key={chip.key}>
            <button
              type="button"
              onClick={() => onRemove(chip.remove)}
              aria-label={`Remove filter: ${chip.label}`}
              className="relative inline-flex h-9 pressable items-center gap-1.5 rounded-full bg-sunken pr-2.5 pl-3.5 text-small text-ink after:absolute after:inset-x-0 after:-inset-y-1 hover:bg-line"
            >
              {chip.label}
              <X aria-hidden="true" className="size-3.5" />
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={onClearAll}
        className="inline-flex min-h-11 items-center px-2 text-small font-medium text-ink underline decoration-1 underline-offset-4 hover:decoration-2"
      >
        Clear all
      </button>
    </div>
  )
}
