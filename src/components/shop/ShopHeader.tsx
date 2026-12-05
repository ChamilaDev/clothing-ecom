import { Breadcrumb, type Crumb } from '@/components/layout/Breadcrumb'
import type { ShopCategory } from '@/data'
import { getCategoryLabel, isCategory } from '@/lib'

const CLOTHING: readonly ShopCategory[] = ['tees', 'polos', 'shirts', 'trousers', 'outerwear']

function crumbsFor(category: ShopCategory): Crumb[] {
  const label = getCategoryLabel(category)
  if (category === 'all') return [{ label: 'Home', to: '/' }, { label }]
  if (CLOTHING.includes(category))
    return [{ label: 'Home', to: '/' }, { label: 'Clothing', to: '/shop/clothing' }, { label }]
  if (isCategory(category))
    return [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop/all' }, { label }]
  return [{ label: 'Home', to: '/' }, { label: 'Shop', to: '/shop/all' }, { label }]
}

type ShopHeaderProps = {
  category: ShopCategory
  count: number
}

/** Breadcrumb, h1 and live product count (announced politely when filters change it). */
export function ShopHeader({ category, count }: ShopHeaderProps) {
  return (
    <header>
      <Breadcrumb items={crumbsFor(category)} />
      <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h1 className="text-h1">{getCategoryLabel(category)}</h1>
        <p aria-live="polite" className="text-small text-subtle tabular-nums">
          {count} {count === 1 ? 'product' : 'products'}
        </p>
      </div>
    </header>
  )
}
