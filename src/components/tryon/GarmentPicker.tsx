import { useId, useState } from 'react'
import { categoryLabels, type Category, type Product } from '@/data'
import { ProductImage } from '@/components/product/ProductImage'
import { formatPrice, getCurrentPrice, isOnSale } from '@/lib'
import { cn } from '@/lib/utils'

type GarmentPickerProps = {
  garments: Product[]
  value: Product
  onChange: (slug: string) => void
}

type Filter = Category | 'all'

/**
 * Try-on-ready garments as a radio list (thumbnail, name, price), with category chips to narrow
 * it. The chips are toggle buttons; arrow keys move through the list.
 */
export function GarmentPicker({ garments, value, onChange }: GarmentPickerProps) {
  const name = useId()
  const [filter, setFilter] = useState<Filter>('all')
  const categories = [...new Set(garments.map((g) => g.category))]
  const shown = filter === 'all' ? garments : garments.filter((g) => g.category === filter)

  return (
    <div>
      <div role="group" aria-label="Filter garments" className="-mx-1 flex flex-wrap gap-1.5">
        {(['all', ...categories] as Filter[]).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
            className={cn(
              'relative inline-flex h-9 pressable items-center rounded-full border px-3.5 text-[13px] font-medium after:absolute after:-inset-1',
              filter === c
                ? 'border-ink bg-ink text-canvas'
                : 'border-line bg-surface text-ink hover:border-ink',
            )}
          >
            {c === 'all' ? 'All' : categoryLabels[c]}
          </button>
        ))}
      </div>

      <fieldset className="mt-4">
        <legend className="sr-only">Garment</legend>
        <ul className="space-y-1.5">
          {shown.map((garment) => {
            const selected = garment.id === value.id
            const sale = isOnSale(garment)
            return (
              <li key={garment.id}>
                <label
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-card border p-2 pr-3 transition-colors duration-fast',
                    'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink',
                    selected ? 'border-ink bg-canvas' : 'border-transparent hover:bg-canvas',
                  )}
                >
                  <input
                    type="radio"
                    name={name}
                    value={garment.slug}
                    checked={selected}
                    onChange={() => onChange(garment.slug)}
                    className="sr-only"
                  />
                  <span className="w-12 shrink-0 overflow-hidden rounded-[8px]">
                    <ProductImage product={garment} decorative showCaption={false} sizes="48px" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-small font-medium text-ink">
                      {garment.name}
                    </span>
                    <span className="block text-[13px] text-body tabular-nums">
                      {sale && <span className="sr-only">Sale price </span>}
                      <span className={sale ? 'text-sale' : undefined}>
                        {formatPrice(getCurrentPrice(garment))}
                      </span>
                      {' · '}
                      {categoryLabels[garment.category]}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-full border',
                      selected ? 'border-ink' : 'border-line',
                    )}
                  >
                    {selected && <span className="size-2.5 rounded-full bg-ink" />}
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>
    </div>
  )
}
