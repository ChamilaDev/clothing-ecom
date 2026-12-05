import { motion } from 'motion/react'
import type { Size } from '@/data'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { FilterSection } from './FilterSection'

type SizeFilterProps = {
  options: Size[]
  selected: Size[]
  /** Called with the value to switch on or off. */
  onToggle: (value: Size) => void
}

/**
 * Toggle buttons in a grid; a product matches if it has any selected size in stock.
 * Switching one on gives a quick spring pop (off with reduced motion).
 */
export function SizeFilter({ options, selected, onToggle }: SizeFilterProps) {
  const reduce = useReducedMotion()
  if (options.length === 0) return null
  return (
    <FilterSection legend="Size">
      <div className="grid grid-cols-4 gap-2">
        {options.map((size) => {
          const on = selected.includes(size)
          return (
            <motion.button
              key={size}
              initial={false}
              animate={on && !reduce ? { scale: [0.92, 1] } : { scale: 1 }}
              transition={SPRING}
              type="button"
              aria-pressed={on}
              onClick={() => onToggle(size)}
              className={cn(
                'flex h-11 pressable items-center justify-center rounded-input border px-1 text-[13px] leading-tight font-medium tabular-nums',
                on
                  ? 'border-ink bg-ink text-canvas'
                  : 'border-line bg-surface text-ink hover:border-ink',
              )}
            >
              {size}
            </motion.button>
          )
        })}
      </div>
    </FilterSection>
  )
}
