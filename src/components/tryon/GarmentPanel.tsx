import { Info } from 'lucide-react'
import type { Ref } from 'react'
import { ColourPicker } from '@/components/product/ColourPicker'
import type { TryOnStudio } from '@/hooks/useTryOnStudio'
import { GarmentPicker } from './GarmentPicker'
import { StudioPanel } from './StudioPanel'

type GarmentPanelProps = {
  studio: TryOnStudio
  headingRef?: Ref<HTMLHeadingElement>
  className?: string
}

/** Step 2: the garment and its colour. */
export function GarmentPanel({ studio, headingRef, className }: GarmentPanelProps) {
  const { product, colour } = studio
  const demoColour = product.colours[0]
  return (
    <StudioPanel number={2} title="Garment" headingRef={headingRef} className={className}>
      <GarmentPicker garments={studio.garments} value={product} onChange={studio.selectProduct} />
      <div className="mt-5 border-t border-line pt-3">
        <ColourPicker
          colours={product.colours}
          value={colour}
          onChange={(c) => studio.selectColour(c.slug)}
        />
        {demoColour && demoColour.slug !== colour.slug && (
          <p className="mt-2 flex gap-2 text-[13px] leading-5 text-body">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            Demo results show {demoColour.name}; your bag gets {colour.name}.
          </p>
        )}
      </div>
    </StudioPanel>
  )
}
