import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import { useId } from 'react'
import type { Colour } from '@/data'
import { isDark } from '@/lib/color'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'

type ColourPickerProps = {
  colours: Colour[]
  value: Colour
  onChange: (colour: Colour) => void
}

/** Native radio buttons styled as swatches: arrow keys move between colours. */
export function ColourPicker({ colours, value, onChange }: ColourPickerProps) {
  const name = useId()
  const reduce = useReducedMotion()

  return (
    <fieldset>
      <legend className="flex min-h-11 items-center gap-1 text-small font-medium text-ink">
        Colour: <span className="font-normal text-body">{value.name}</span>
      </legend>
      <div className="-ml-1.5 flex flex-wrap">
        {colours.map((colour) => {
          const selected = colour.slug === value.slug
          return (
            <label
              key={colour.slug}
              title={colour.name}
              className="group relative flex size-11 pressable cursor-pointer items-center justify-center"
            >
              <input
                type="radio"
                name={name}
                value={colour.slug}
                checked={selected}
                onChange={() => onChange(colour)}
                className="peer sr-only"
              />
              <span className="sr-only">{colour.name}</span>
              {/* The selection ring slides to the new swatch (spring). */}
              {selected && (
                <motion.span
                  aria-hidden="true"
                  layoutId={reduce ? undefined : `colour-ring-${name}`}
                  transition={SPRING}
                  className="pointer-events-none absolute inset-0.5 rounded-full border-2 border-ink"
                />
              )}
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-8 items-center justify-center rounded-full border border-ink/15 ring-offset-2 ring-offset-canvas',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-ink',
                  !selected && 'group-hover:ring-1 group-hover:ring-subtle',
                )}
                style={{ backgroundColor: colour.hex }}
              >
                {selected && (
                  <Check
                    className={cn('size-4', isDark(colour.hex) ? 'text-white' : 'text-ink')}
                    strokeWidth={2.5}
                  />
                )}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
