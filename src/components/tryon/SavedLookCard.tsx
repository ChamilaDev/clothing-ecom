import { Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { ImageWithFallback } from '@/components/ui'
import type { Look } from '@/data'
import { getDemoModel, getProductById } from '@/lib'
import { SaveLookButton } from './SaveLookButton'

/** A saved try-on look: the front result, who wears what, and links to the product and studio. */
export function SavedLookCard({ look }: { look: Look }) {
  const product = getProductById(look.productId)
  const model = getDemoModel(look.modelId)
  if (!product || !model) return null
  const colour = product.colours.find((c) => c.slug === look.colour) ?? product.colours[0]

  return (
    <article className="flex flex-col gap-3">
      <div className="relative">
        <ImageWithFallback
          src={look.results.front}
          alt={`AI try-on: ${model.name} wearing the ${product.name}`}
          label={`${model.name} · ${product.name}`}
          tint={colour?.hex}
          ratio="3/4"
        />
        <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ai px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
          <Sparkles aria-hidden="true" className="size-3" />
          AI look
        </span>
      </div>
      <div>
        <h3 className="font-sans text-small font-medium text-ink">
          <Link to={`/product/${product.slug}`} className="underline-offset-4 hover:underline">
            {product.name}
          </Link>
        </h3>
        <p className="mt-0.5 text-small text-subtle">
          On {model.name} · {model.description}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <Link
          to={`/try-on?product=${product.slug}&model=${model.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 text-small font-medium text-ai underline-offset-4 hover:underline"
        >
          <Sparkles aria-hidden="true" className="size-4" />
          Open in Try-On
        </Link>
        <SaveLookButton
          lookId={look.id}
          compact
          lookName={`${model.name} in the ${product.name}`}
        />
      </div>
    </article>
  )
}
