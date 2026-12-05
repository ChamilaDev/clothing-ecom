import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { Price, ProductImage } from '@/components/product'
import { categoryLabels, type Product } from '@/data'
import { getRelatedProducts } from '@/lib'

type StylistSuggestionProps = {
  /** Products in the bag, most recently added last. */
  inBag: Product[]
}

/**
 * "Goes well with…": one product that pairs with the newest item in the bag and is not already
 * in it. Scripted (tag overlap), like the stylist. An AI feature, so it gets the blue accent.
 */
export function StylistSuggestion({ inBag }: StylistSuggestionProps) {
  const anchor = inBag.at(-1)
  if (!anchor) return null
  const inBagIds = new Set(inBag.map((p) => p.id))
  const pick = getRelatedProducts(anchor, 8).find((p) => !inBagIds.has(p.id))
  if (!pick) return null

  return (
    <aside
      aria-labelledby="stylist-pick-title"
      className="relative isolate overflow-hidden rounded-panel-lg bg-ai-soft p-5 sm:p-6"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(var(--color-ai)_1px,transparent_1px)] bg-size-[14px_14px] opacity-10"
      />
      <p className="inline-flex items-center gap-1.5 text-label text-ai">
        <Sparkles aria-hidden="true" className="size-3.5" />
        AI Stylist
      </p>
      <div className="mt-4 flex items-center gap-4 sm:gap-6">
        <Link
          to={`/product/${pick.slug}`}
          tabIndex={-1}
          aria-hidden="true"
          className="w-20 shrink-0 sm:w-24"
        >
          <ProductImage product={pick} showCaption={false} decorative />
        </Link>
        <div className="min-w-0 flex-1">
          <h2 id="stylist-pick-title" className="text-h4">
            Goes well with your {anchor.name}
          </h2>
          <p className="mt-1 text-small text-body">
            {pick.name} · {categoryLabels[pick.category]}
          </p>
          <Price product={pick} className="mt-1 text-small" />
          <Link
            to={`/product/${pick.slug}`}
            className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-ai underline-offset-4 hover:underline"
          >
            View it
            <span className="sr-only">: {pick.name}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </aside>
  )
}
