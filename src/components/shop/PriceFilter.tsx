import { useState } from 'react'
import { Slider } from '@/components/ui'
import { formatPrice } from '@/lib'
import { FilterSection } from './FilterSection'

type PriceFilterProps = {
  bounds: { min: number; max: number }
  minPrice?: number
  maxPrice?: number
  /** Called when a drag or key press ends. A bound left at its limit is sent as `undefined`. */
  onChange: (range: { minPrice?: number; maxPrice?: number }) => void
}

/**
 * Two-thumb price slider. It keeps its own value while dragging and reports on release.
 * The parent remounts it (via `key`) when the range changes elsewhere, e.g. a chip is removed.
 */
export function PriceFilter({ bounds, minPrice, maxPrice, onChange }: PriceFilterProps) {
  const clamp = (n: number) => Math.min(bounds.max, Math.max(bounds.min, n))
  const [range, setRange] = useState<[number, number]>([
    clamp(minPrice ?? bounds.min),
    clamp(maxPrice ?? bounds.max),
  ])

  if (bounds.max <= bounds.min) return null

  return (
    <FilterSection legend="Price" aside={`${formatPrice(range[0])} – ${formatPrice(range[1])}`}>
      <Slider
        min={bounds.min}
        max={bounds.max}
        step={1}
        minStepsBetweenThumbs={1}
        value={range}
        thumbLabels={['Minimum price', 'Maximum price']}
        onValueChange={(v) => setRange([v[0] ?? bounds.min, v[1] ?? bounds.max])}
        onValueCommit={([lo = bounds.min, hi = bounds.max]) =>
          onChange({
            minPrice: lo > bounds.min ? lo : undefined,
            maxPrice: hi < bounds.max ? hi : undefined,
          })
        }
      />
      <div className="mt-1 flex justify-between text-[13px] text-subtle tabular-nums">
        <span>{formatPrice(bounds.min)}</span>
        <span>{formatPrice(bounds.max)}</span>
      </div>
    </FilterSection>
  )
}
