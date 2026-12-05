import { useMemo } from 'react'
import { useParams } from 'react-router'
import {
  ActiveFilters,
  CategoryPills,
  EmptyResults,
  FilterPanel,
  FilterSheet,
  ProductGrid,
  ShopHeader,
  SortSelect,
  TryOnToggle,
} from '@/components/shop'
import { useShopQuery } from '@/hooks'
import {
  getByCategory,
  getCategoryLabel,
  getFacets,
  isCategory,
  isShopCategory,
  queryProducts,
} from '@/lib'
import {
  EMPTY_FILTERS,
  filtersFromValues,
  getFilterValues,
  PAGE_SIZE,
  toProductFilters,
  type FilterUpdate,
  type FilterValues,
} from '@/lib/shopParams'
import { NotFoundPage } from './NotFound'
import { FEATURES } from '@/config/features'

/**
 * /shop/:category. All state (type, filters, Try-On toggle, sort, load-more count) lives in the
 * query string via useShopQuery, so reloads, Back and shared links show the same results.
 *
 *  base     every product in the category
 *  typed    base narrowed by the sub-category pills (group pages only); drives the filter options
 *  results  typed after sidebar filters + Try-On toggle, sorted
 */
export function ShopPage() {
  const { category = 'all' } = useParams()
  const [query, update] = useShopQuery()
  const valid = isShopCategory(category)

  const base = useMemo(() => getByCategory(category), [category])
  const typed = useMemo(
    () =>
      valid && !isCategory(category) && query.types.length
        ? base.filter((p) => query.types.includes(p.category))
        : base,
    [base, category, query.types, valid],
  )
  const facets = useMemo(() => getFacets(typed), [typed])
  const results = useMemo(
    () => queryProducts(typed, toProductFilters(query), query.sort),
    [typed, query],
  )

  if (!valid) return <NotFoundPage />

  const label = getCategoryLabel(category)
  const values = getFilterValues(query)
  const visible = results.slice(0, query.show)
  const clearAll = () =>
    update({ ...EMPTY_FILTERS, minPrice: undefined, maxPrice: undefined, types: [], tryOn: false })
  const applyValues = (change: FilterUpdate) => update((q) => change(getFilterValues(q)))
  const countFor = (draft: FilterValues) =>
    queryProducts(typed, filtersFromValues(draft, query.tryOn)).length

  const activeFilters = (
    <ActiveFilters
      query={query}
      bounds={facets.priceRange}
      onRemove={update}
      onClearAll={clearAll}
    />
  )

  return (
    <div className="page-container pt-4 pb-24 md:pt-8">
      <ShopHeader category={category} count={results.length} />

      <div className="mt-6">
        <CategoryPills
          category={category}
          base={base}
          query={query}
          onSelectType={(type) => update({ types: type ? [type] : [] })}
        />
      </div>

      <div className="mt-8 lg:grid lg:grid-cols-12 lg:gap-6">
        {/* Desktop sidebar: filters apply immediately */}
        <aside
          aria-labelledby="filters-title"
          className="hidden lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:col-span-3 lg:block lg:max-h-[calc(100dvh-var(--header-h)-3rem)] lg:self-start lg:overflow-y-auto lg:pr-6"
        >
          <h2 id="filters-title" className="sr-only">
            Filters
          </h2>
          <FilterPanel facets={facets} values={values} onChange={applyValues} />
        </aside>

        <div className="lg:col-span-9">
          {/* Phones and tablets: sticky Filters + Sort row, then the Try-On toggle */}
          <div className="sticky top-(--header-h) z-30 -mx-(--gutter) flex gap-3 border-b border-line bg-canvas/90 px-(--gutter) py-3 backdrop-blur-md lg:hidden">
            <FilterSheet
              facets={facets}
              values={values}
              countFor={countFor}
              onApply={(draft) => update(draft)}
              className="flex-1"
            />
            <SortSelect
              value={query.sort}
              onChange={(sort) => update({ sort })}
              className="flex-1"
            />
          </div>
          <div className="mt-2 lg:hidden">
            {FEATURES.aiTryOn && (
              <TryOnToggle checked={query.tryOn} onChange={(tryOn) => update({ tryOn })} />
            )}
            <div className="mt-2 empty:hidden">{activeFilters}</div>
          </div>

          {/* Desktop toolbar: chips left, toggle + sort right */}
          <div className="mb-8 hidden items-start justify-between gap-6 lg:flex">
            <div className="min-h-11 flex-1 pt-1">{activeFilters}</div>
            <div className="flex shrink-0 items-center gap-6">
              {FEATURES.aiTryOn && (
                <TryOnToggle checked={query.tryOn} onChange={(tryOn) => update({ tryOn })} />
              )}
              <SortSelect
                value={query.sort}
                onChange={(sort) => update({ sort })}
                showLabel
                className="w-60"
              />
            </div>
          </div>

          <h2 className="sr-only">Products</h2>
          <div className="mt-6 lg:mt-0">
            {results.length > 0 ? (
              <ProductGrid
                products={visible}
                total={results.length}
                colours={query.colours}
                onLoadMore={() => update((q) => ({ show: q.show + PAGE_SIZE }), { keepShow: true })}
              />
            ) : (
              <EmptyResults
                categoryLabel={label}
                totalInCategory={base.length}
                onClearAll={clearAll}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
