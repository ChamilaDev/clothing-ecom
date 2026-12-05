import type { Ref } from 'react'
import { ANGLES, demoModels } from '@/data'
import type { TryOnStudio } from '@/hooks/useTryOnStudio'
import { ConsentCheckbox } from './ConsentCheckbox'
import { ModelPicker } from './ModelPicker'
import { PhotoTips } from './PhotoTips'
import { StudioPanel } from './StudioPanel'
import { UploadSlots } from './UploadSlots'

type PhotoPanelProps = {
  studio: TryOnStudio
  headingRef?: Ref<HTMLHeadingElement>
  className?: string
}

/** Step 1: a demo model, or the shopper's own photo(s) once they have agreed to the notice. */
export function PhotoPanel({ studio, headingRef, className }: PhotoPanelProps) {
  const angles = studio.mode === '360' ? ANGLES : (['front'] as const)
  return (
    <StudioPanel number={1} title="Photo" headingRef={headingRef} className={className}>
      <ModelPicker
        models={demoModels}
        value={studio.source === 'model' ? studio.model?.id : undefined}
        onChange={studio.selectModel}
      />

      <div className="my-6 flex items-center gap-3 text-[13px] text-subtle">
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
        or use your own photo
        <span aria-hidden="true" className="h-px flex-1 bg-line" />
      </div>

      <div className="space-y-4">
        <ConsentCheckbox checked={studio.consent} onChange={studio.setConsent} />
        <UploadSlots
          angles={angles}
          uploads={studio.uploads}
          enabled={studio.consent}
          onAdd={studio.setUpload}
          onRemove={studio.removeUpload}
        />
        {studio.mode === '360' && (
          <p className="text-[13px] leading-5 text-body">
            360° needs four photos: front, left side, back and right side.
          </p>
        )}
        <PhotoTips />
      </div>
    </StudioPanel>
  )
}
