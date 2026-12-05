import { Link } from 'react-router'
import { categoryLabels, type Category, type ShopCategory } from '@/data'
import { getFacets, isCategory } from '@/lib'
import { DEFAULT_QUERY, toSearchParams, type ShopQuery } from '@/lib/shopParams'
import type { Product } from '@/data'
import { cn } from '@/lib/utils'

const CLOTHING: Category[] = ['tees', 'polos', 'shirts', 'trousers', 'outerwear']
const OTHER: Category[] = ['shoes', 'accessories']

const pill =
  'pressable inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border px-4 text-small whitespace-nowrap'
const pillOff = 'border-line bg-surface text-ink hover:border-ink'
const pillOn = 'border-ink bg-ink text-canvas'

type CategoryPillsProps = {
  category: ShopCategory
  /** Products of the current page before any filter, used for the type counts. */
  base: Product[]
  query: ShopQuery
  onSelectType: (type: Category | undefined) => void
}

/**
 * Group pages (all / new / clothing / sale): pills filter by sub-category (`?type=`), with counts.
 * Single-category pages: pills link to the sibling categories, keeping the Try-On toggle and sort.
 */
export function CategoryPills({ category, base, query, onSelectType }: CategoryPillsProps) {
  const rowClass =
    '-mx-(--gutter) flex gap-2 overflow-x-auto px-(--gutter) pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0'

  if (isCategory(category)) {
    const siblings = CLOTHING.includes(category) ? CLOTHING : OTHER
    const parent = CLOTHING.includes(category)
      ? { label: 'All clothing', to: '/shop/clothing' }
      : { label: 'All products', to: '/shop/all' }
    const keep = toSearchParams({ ...DEFAULT_QUERY, tryOn: query.tryOn, sort: query.sort })
    const search = keep.size ? `?${keep.toString()}` : ''

    return (
      <nav aria-label="Categories">
        <ul className={rowClass}>
          <li>
            <Link to={`${parent.to}${search}`} className={cn(pill, pillOff)}>
              {parent.label}
            </Link>
          </li>
          {siblings.map((sibling) => (
            <li key={sibling}>
              <Link
                to={`/shop/${sibling}${search}`}
                aria-current={sibling === category ? 'page' : undefined}
                className={cn(pill, sibling === category ? pillOn : pillOff)}
              >
                {categoryLabels[sibling]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    )
  }

  const types = getFacets(base).categories
  if (types.length < 2) return null
  const active = query.types[0]

  return (
    <div role="group" aria-label="Filter by category">
      <ul className={rowClass}>
        <li>
          <button
            type="button"
            aria-pressed={!active}
            onClick={() => onSelectType(undefined)}
            className={cn(pill, !active ? pillOn : pillOff)}
          >
            All
            <span className={cn('tabular-nums', !active ? 'text-canvas/70' : 'text-subtle')}>
              {base.length}
            </span>
          </button>
        </li>
        {types.map(({ value, count }) => {
          const on = active === value
          return (
            <li key={value}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => onSelectType(on ? undefined : value)}
                className={cn(pill, on ? pillOn : pillOff)}
              >
                {categoryLabels[value]}
                <span className={cn('tabular-nums', on ? 'text-canvas/70' : 'text-subtle')}>
                  {count}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
