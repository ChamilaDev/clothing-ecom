import { ImagePlus, X } from 'lucide-react'
import { ImageWithFallback } from '@/components/ui'
import type { Angle } from '@/data'
import type { Uploads } from '@/hooks/useTryOnStudio'
import { cn } from '@/lib/utils'

const ANGLE_LABELS: Record<Angle, string> = {
  front: 'Front',
  left: 'Left side',
  back: 'Back',
  right: 'Right side',
}

type UploadSlotsProps = {
  angles: readonly Angle[]
  uploads: Uploads
  /** Adding photos waits for the consent checkbox. */
  enabled: boolean
  onAdd: (angle: Angle, file: File) => void
  onRemove: (angle: Angle) => void
}

/**
 * One photo slot per angle (Front in Quick mode, four in 360°). A slot is a styled file input;
 * a chosen photo shows as a local preview (an object URL: it never leaves the browser in demo
 * mode) with a remove button.
 */
export function UploadSlots({ angles, uploads, enabled, onAdd, onRemove }: UploadSlotsProps) {
  return (
    <ul
      className={cn(
        'grid gap-3',
        angles.length > 1 ? 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-2' : 'grid-cols-2',
      )}
    >
      {angles.map((angle) => {
        const url = uploads[angle]
        const label = ANGLE_LABELS[angle]
        return (
          <li key={angle} className="relative">
            {url ? (
              <div className="relative overflow-hidden rounded-card">
                <ImageWithFallback
                  src={url}
                  alt={`Your photo, ${label.toLowerCase()}`}
                  ratio="3/4"
                />
                <span className="absolute bottom-2 left-2 rounded-full bg-surface/90 px-2.5 py-1 text-[11px] font-semibold tracking-[0.1em] text-ink uppercase">
                  {label}
                </span>
                <button
                  type="button"
                  onClick={() => onRemove(angle)}
                  aria-label={`Remove ${label.toLowerCase()} photo`}
                  className="absolute top-1 right-1 flex size-11 pressable items-center justify-center"
                >
                  <span className="flex size-8 items-center justify-center rounded-full bg-surface text-ink shadow-sm">
                    <X aria-hidden="true" className="size-4" />
                  </span>
                </button>
              </div>
            ) : (
              <label
                className={cn(
                  'flex aspect-[3/4] flex-col items-center justify-center gap-2 rounded-card border border-dashed p-3 text-center text-small',
                  'has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ink',
                  enabled
                    ? 'cursor-pointer border-ink/40 bg-canvas text-ink hover:border-ink'
                    : 'cursor-not-allowed border-line bg-canvas/60 text-subtle',
                )}
              >
                <input
                  type="file"
                  accept="image/*"
                  disabled={!enabled}
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) onAdd(angle, file)
                    event.target.value = ''
                  }}
                  className="sr-only"
                />
                <ImagePlus aria-hidden="true" className="size-6" />
                <span className="font-medium">
                  <span className="sr-only">Add </span>
                  {label}
                  <span className="sr-only"> photo</span>
                </span>
              </label>
            )}
          </li>
        )
      })}
    </ul>
  )
}
