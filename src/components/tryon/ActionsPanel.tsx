import { Heart, ShoppingBag } from 'lucide-react'
import { useRef } from 'react'
import { AddedNotice } from '@/components/product/AddedNotice'
import { Price } from '@/components/product/Price'
import { SizePicker } from '@/components/product/SizePicker'
import { Button } from '@/components/ui'
import { useBuyBox } from '@/hooks/useBuyBox'
import type { TryOnStudio } from '@/hooks/useTryOnStudio'
import { cn } from '@/lib/utils'
import { DownloadButton } from './DownloadButton'
import { SaveLookButton } from './SaveLookButton'

type ActionsPanelProps = {
  studio: TryOnStudio
  className?: string
}

/**
 * Buy and keep: size (preset to the demo model's usual size when in stock), Add to bag, and,
 * once there is a result, Save look and Download. Remount per garment and model (key) so the
 * size choice starts fresh.
 */
export function ActionsPanel({ studio, className }: ActionsPanelProps) {
  const { product, colour, model, look, hasResult, angle } = studio
  const sizeRef = useRef<HTMLFieldSetElement>(null)
  const buy = useBuyBox(
    product,
    colour,
    sizeRef,
    studio.source === 'model' ? model?.usualSize : undefined,
  )
  const demoColour = product.colours[0]
  const lookName = model ? `${model.name} in the ${product.name}` : product.name

  return (
    <section
      aria-label="Buy or save this look"
      className={cn('rounded-panel bg-surface p-5', className)}
    >
      <div className="flex items-baseline justify-between gap-3">
        <p className="truncate text-small font-medium text-ink">{product.name}</p>
        <Price product={product} className="shrink-0 text-small" />
      </div>

      <div className="mt-2">
        <SizePicker
          ref={sizeRef}
          sizes={product.sizes}
          soldOut={product.soldOutSizes}
          value={buy.size}
          onChange={buy.setSize}
          error={buy.error}
          aside={
            model && studio.source === 'model' ? (
              <span className="flex min-h-11 items-center text-[13px] text-body">
                {model.name} wears {model.usualSize}
              </span>
            ) : undefined
          }
        />
      </div>

      <Button size="lg" className="mt-4 w-full" onClick={(event) => buy.add(event)}>
        <ShoppingBag aria-hidden="true" />
        Add to bag
      </Button>
      <div className="mt-3 empty:hidden">
        <AddedNotice message={buy.added} />
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {hasResult && look ? (
          <SaveLookButton lookId={look.id} lookName={lookName} className="flex-1 justify-center" />
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full border border-line bg-surface px-4 text-small font-medium text-ink opacity-40"
          >
            <Heart aria-hidden="true" className="size-4" />
            Save look
          </button>
        )}
        <DownloadButton
          disabled={!hasResult}
          src={look?.results[angle]}
          tint={demoColour?.hex ?? '#E4E0D8'}
          label={lookName}
          fileName={`tint-${model?.id ?? 'look'}-${product.slug}`}
          className="flex-1 justify-center"
        />
      </div>
      {!hasResult && (
        <p className="mt-2 text-center text-[13px] text-subtle">
          Generate a try-on to save or download it.
        </p>
      )}
    </section>
  )
}
