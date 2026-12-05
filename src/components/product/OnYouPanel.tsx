import { Play, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { SaveLookButton } from '@/components/tryon'
import { Button, ImageWithFallback } from '@/components/ui'
import type { Product } from '@/data'
import { getDemoModel, getLook } from '@/lib'

/** The demo model shown in the teaser; the studio offers all four. */
const TEASER_MODEL = 'kai'

/**
 * Dark AI panel inviting the shopper to try the product on. Shows a pre-made demo look (from
 * looks.ts) so it works offline. On ink, blue is used only as a fill, never as text (§2).
 */
export function OnYouPanel({ product }: { product: Product }) {
  const model = getDemoModel(TEASER_MODEL)
  const look = getLook(TEASER_MODEL, product.id)
  const lookColour = product.colours.find((c) => c.slug === look?.colour) ?? product.colours[0]
  const tryOnHref = `/try-on?product=${product.slug}`

  return (
    <div className="relative isolate overflow-hidden rounded-card bg-ink p-5 text-canvas dark-surface sm:p-8 lg:aspect-[4/5] lg:p-10">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(var(--color-ai)_1px,transparent_1px)] bg-size-[16px_16px] opacity-25"
      />
      <div className="grid h-full gap-8 sm:grid-cols-2 sm:items-center lg:grid-cols-1 lg:content-between xl:grid-cols-2 xl:content-center">
        <div className="mx-auto flex w-full max-w-72 flex-col items-start gap-3 sm:max-w-none lg:max-w-56 xl:max-w-none">
          <figure className="relative w-full">
            <ImageWithFallback
              src={look?.results.front}
              alt={
                model
                  ? `AI try-on: ${model.name}, ${model.description}, wearing the ${product.name}`
                  : `AI try-on of the ${product.name}`
              }
              label={model ? `${model.name} · ${product.name}` : product.name}
              tint={lookColour?.hex}
              ratio="3/4"
            />
            <figcaption className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-ai px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-white uppercase">
              <Sparkles aria-hidden="true" className="size-3" />
              AI result
            </figcaption>
          </figure>
          {look && <SaveLookButton lookId={look.id} tone="dark" />}
        </div>

        <div>
          <p className="inline-flex items-center gap-1.5 text-label text-ai-soft">
            <Sparkles aria-hidden="true" className="size-3.5" />
            AI Try-On
          </p>
          <h2 className="mt-3 text-h2 text-canvas">See it on you before you buy.</h2>
          <p className="mt-4 text-copy text-canvas/75">
            Upload a photo or pick a demo model, and see the {product.name} on you from four angles
            in under a minute.
          </p>
          <div className="mt-7 flex flex-col gap-2 sm:items-start">
            <Button asChild variant="ai" size="lg">
              <Link to={tryOnHref}>
                <Sparkles aria-hidden="true" />
                Try it on with AI
              </Link>
            </Button>
            <Link
              to={`${tryOnHref}&mode=demo`}
              className="inline-flex min-h-11 items-center gap-2 self-start text-small font-medium text-canvas underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              <Play aria-hidden="true" className="size-4" />
              Watch a 10-second demo
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
