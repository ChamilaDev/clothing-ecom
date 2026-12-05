import type { Facets } from '@/lib'
import { toggleValue, type FilterUpdate, type FilterValues } from '@/lib/shopParams'
import { ColourFilter } from './ColourFilter'
import { FitFilter } from './FitFilter'
import { PriceFilter } from './PriceFilter'
import { SizeFilter } from './SizeFilter'

type FilterPanelProps = {
  facets: Facets
  values: FilterValues
  /** Changes are functions of the latest values, so quick toggles never undo each other. */
  onChange: (update: FilterUpdate) => void
}

/** All filter controls. Shared by the desktop sidebar (applies at once) and the mobile sheet (draft). */
export function FilterPanel({ facets, values, onChange }: FilterPanelProps) {
  const { min, max } = facets.priceRange
  return (
    <div>
      <SizeFilter
        options={facets.sizes}
        selected={values.sizes}
        onToggle={(size) => onChange((v) => ({ sizes: toggleValue(v.sizes, size) }))}
      />
      <ColourFilter
        options={facets.colourFamilies}
        selected={values.colours}
        onToggle={(colour) => onChange((v) => ({ colours: toggleValue(v.colours, colour) }))}
      />
      <PriceFilter
        key={`${min}-${max}-${values.minPrice ?? ''}-${values.maxPrice ?? ''}`}
        bounds={facets.priceRange}
        minPrice={values.minPrice}
        maxPrice={values.maxPrice}
        onChange={(range) => onChange(() => range)}
      />
      <FitFilter
        options={facets.fits}
        selected={values.fits}
        onToggle={(fit) => onChange((v) => ({ fits: toggleValue(v.fits, fit) }))}
      />
    </div>
  )
}
