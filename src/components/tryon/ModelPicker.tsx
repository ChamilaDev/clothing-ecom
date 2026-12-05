import { Check } from 'lucide-react'
import { useId } from 'react'
import { ImageWithFallback } from '@/components/ui'
import type { DemoModel } from '@/data'
import { cn } from '@/lib/utils'

type ModelPickerProps = {
  models: DemoModel[]
  /** The chosen model, or nothing (none yet, or the shopper's own photo is in use). */
  value: string | undefined
  onChange: (id: string) => void
}

/** The four demo models as radio cards: photo, name, height and usual size. */
export function ModelPicker({ models, value, onChange }: ModelPickerProps) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-3 text-small font-medium text-ink">Pick a demo model</legend>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
        {models.map((model) => {
          const selected = model.id === value
          return (
            <label key={model.id} className="group relative block pressable cursor-pointer">
              <input
                type="radio"
                name={name}
                value={model.id}
                checked={selected}
                onChange={() => onChange(model.id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  'block overflow-hidden rounded-card border-2 bg-canvas transition-colors duration-fast',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                  selected ? 'border-ink' : 'border-transparent group-hover:border-line',
                )}
              >
                <ImageWithFallback
                  src={model.photos.front}
                  alt=""
                  decorative
                  label={model.name}
                  ratio="3/4"
                  rounded={false}
                  showCaption={false}
                  sizes="(min-width: 1024px) 140px, 45vw"
                />
                <span className="block px-2.5 py-2">
                  <span className="block text-small font-medium text-ink">{model.name}</span>
                  <span className="block text-[13px] leading-5 text-body">{model.description}</span>
                </span>
              </span>
              {selected && (
                <span
                  aria-hidden="true"
                  className="absolute top-2 right-2 flex size-6 animate-in items-center justify-center rounded-full bg-ink text-canvas duration-fast zoom-in-75 motion-reduce:animate-none"
                >
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
              )}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
