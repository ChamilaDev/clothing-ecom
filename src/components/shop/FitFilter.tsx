import type { Fit } from '@/data'
import { FIT_LABELS } from '@/lib'
import { FilterSection } from './FilterSection'

type FitFilterProps = {
  options: { value: Fit; count: number }[]
  selected: Fit[]
  /** Called with the value to switch on or off. */
  onToggle: (value: Fit) => void
}

/** Native checkboxes: the most familiar control for "any of these". Hidden when nothing has a fit. */
export function FitFilter({ options, selected, onToggle }: FitFilterProps) {
  if (options.length === 0) return null
  return (
    <FilterSection legend="Fit">
      <ul className="flex flex-col">
        {options.map(({ value, count }) => (
          <li key={value}>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-small text-ink">
              <input
                type="checkbox"
                checked={selected.includes(value)}
                onChange={() => onToggle(value)}
                className="size-4.5 shrink-0 cursor-pointer accent-ink"
              />
              <span className="flex-1">{FIT_LABELS[value]}</span>
              <span className="text-subtle tabular-nums">{count}</span>
            </label>
          </li>
        ))}
      </ul>
    </FilterSection>
  )
}
