import { useMemo, useRef } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { Breadcrumb, type Crumb } from '@/components/layout'
import {
  CompleteTheLook,
  MediaTabs,
  ProductInfo,
  ReviewsSection,
  StickyBuyBar,
} from '@/components/product'
import type { Colour, Product } from '@/data'
import { useBuyBox } from '@/hooks'
import { getCategoryLabel, getProductBySlug, getReviewStats } from '@/lib'
import { NotFoundPage } from './NotFound'

/** /product/:slug. Unknown slugs show the 404 page. */
export function ProductPage() {
  const { slug = '' } = useParams()
  const product = getProductBySlug(slug)
  const firstColour = product?.colours[0]
  if (!product || !firstColour) return <NotFoundPage />
  // Keyed so size, messages and tabs reset when moving to another product.
  return <ProductView key={product.id} product={product} defaultColour={firstColour} />
}

const OTHER_CATEGORIES = new Set(['shoes', 'accessories'])

function crumbsFor(product: Product): Crumb[] {
  const category = { label: getCategoryLabel(product.category), to: `/shop/${product.category}` }
  const trail: Crumb[] = [{ label: 'Home', to: '/' }]
  if (!OTHER_CATEGORIES.has(product.category))
    trail.push({ label: 'Clothing', to: '/shop/clothing' })
  return [...trail, category, { label: product.name }]
}

/**
 * Size changes re-render this view, so the heavy sections (media, reviews, related products)
 * are memoised and only update when their own props change.
 *
 * The colour lives in `?colour=` (shop cards link to the filtered colour, and a shared link
 * opens on the same colour). Everything else is local state.
 */
function ProductView({ product, defaultColour }: { product: Product; defaultColour: Colour }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const colour = product.colours.find((c) => c.slug === searchParams.get('colour')) ?? defaultColour
  const actionsRef = useRef<HTMLDivElement>(null)
  const sizeRef = useRef<HTMLFieldSetElement>(null)
  const buy = useBuyBox(product, colour, sizeRef)
  const stats = useMemo(() => getReviewStats(product.id), [product.id])

  const changeColour = (next: Colour) => {
    const params = new URLSearchParams(searchParams)
    if (next.slug === defaultColour.slug) params.delete('colour')
    else params.set('colour', next.slug)
    setSearchParams(params, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <title>{`${product.name} · Hue & Co`}</title>
      <meta name="description" content={product.description} />

      <div className="page-container pt-4 md:pt-8">
        <Breadcrumb items={crumbsFor(product)} hideCurrentOnMobile />

        <div className="mt-6 grid gap-8 md:mt-8 lg:grid-cols-12 lg:gap-6">
          <div className="min-w-0 lg:col-span-7">
            <MediaTabs product={product} colour={colour} />
          </div>
          <div className="min-w-0 lg:col-span-5 lg:pl-6 xl:pl-10">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)]">
              <ProductInfo
                product={product}
                colour={colour}
                onColourChange={changeColour}
                buy={buy}
                stats={stats}
                sizeRef={sizeRef}
                actionsRef={actionsRef}
              />
            </div>
          </div>
        </div>
      </div>

      <ReviewsSection product={product} stats={stats} />
      <CompleteTheLook product={product} />
      {/* Room for the mobile sticky bar so it never covers the last row. */}
      <div aria-hidden="true" className="h-24 lg:h-32" />

      <StickyBuyBar product={product} buy={buy} watch={actionsRef} />
    </>
  )
}
