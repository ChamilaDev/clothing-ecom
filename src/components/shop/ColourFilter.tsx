import { Check } from 'lucide-react'
import { motion } from 'motion/react'
import type { ColourFamily } from '@/data'
import { COLOUR_FAMILIES } from '@/lib'
import { isDark } from '@/lib/color'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { FilterSection } from './FilterSection'

type ColourFilterProps = {
  options: { value: ColourFamily; count: number }[]
  selected: ColourFamily[]
  /** Called with the value to switch on or off. */
  onToggle: (value: ColourFamily) => void
}

/** Round swatches with a small name under each; a check mark shows the selected ones. */
export function ColourFilter({ options, selected, onToggle }: ColourFilterProps) {
  const reduce = useReducedMotion()
  if (options.length === 0) return null
  return (
    <FilterSection legend="Colour">
      <div className="grid grid-cols-5 gap-x-1 gap-y-3">
        {options.map(({ value, count }) => {
          const meta = COLOUR_FAMILIES.find((c) => c.family === value)
          if (!meta) return null
          const on = selected.includes(value)
          return (
            <button
              key={value}
              type="button"
              aria-pressed={on}
              aria-label={`${meta.label}, ${count} ${count === 1 ? 'product' : 'products'}`}
              onClick={() => onToggle(value)}
              className="group flex min-h-11 pressable flex-col items-center gap-1.5 rounded-input py-1"
            >
              <motion.span
                initial={false}
                animate={on && !reduce ? { scale: [0.92, 1] } : { scale: 1 }}
                transition={SPRING}
                className={cn(
                  'flex size-8 items-center justify-center rounded-full ring-1 ring-ink/15 ring-inset',
                  on && 'ring-2 ring-ink ring-offset-2 ring-offset-canvas',
                )}
                style={{ backgroundColor: meta.hex }}
              >
                {on && (
                  <Check
                    aria-hidden="true"
                    className={cn('size-4', isDark(meta.hex) ? 'text-white' : 'text-ink')}
                  />
                )}
              </motion.span>
              <span
                aria-hidden="true"
                className={cn('text-[11px] leading-none', on ? 'text-ink' : 'text-subtle')}
              >
                {meta.label}
              </span>
            </button>
          )
        })}
      </div>
    </FilterSection>
  )
}
