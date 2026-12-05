import { useId } from 'react'
import { ChevronDown } from 'lucide-react'
import { SORT_OPTIONS, type SortOption } from '@/lib'
import { isSortOption } from '@/lib/filters'
import { cn } from '@/lib/utils'

type SortSelectProps = {
  value: SortOption
  onChange: (value: SortOption) => void
  /** Show the "Sort by" label (desktop); otherwise it is visually hidden. */
  showLabel?: boolean
  className?: string
}

/** A styled native select: reliable on phones and with screen readers. */
export function SortSelect({ value, onChange, showLabel = false, className }: SortSelectProps) {
  const id = useId()
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <label
        htmlFor={id}
        className={cn('text-small whitespace-nowrap text-subtle', !showLabel && 'sr-only')}
      >
        Sort by
      </label>
      <div className="relative w-full">
        <select
          id={id}
          value={value}
          onChange={(event) => {
            if (isSortOption(event.target.value)) onChange(event.target.value)
          }}
          className="h-11 w-full cursor-pointer appearance-none rounded-full border border-line bg-surface pr-10 pl-4 text-small font-medium text-ink hover:border-ink"
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink"
        />
      </div>
    </div>
  )
}
