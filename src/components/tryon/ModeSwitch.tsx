import { motion } from 'motion/react'
import { useId } from 'react'
import type { StudioMode } from '@/hooks/useTryOnStudio'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'

const MODES: { value: StudioMode; label: string; detail: string }[] = [
  { value: 'quick', label: 'Quick', detail: '1 photo' },
  { value: '360', label: '360°', detail: '4 photos' },
]

type ModeSwitchProps = {
  value: StudioMode
  onChange: (mode: StudioMode) => void
  className?: string
}

/**
 * Segmented control for the try-on mode. Native radios (arrow keys move between them); the ink
 * pill slides to the chosen mode (spring; jumps with reduced motion).
 */
export function ModeSwitch({ value, onChange, className }: ModeSwitchProps) {
  const name = useId()
  const reduce = useReducedMotion()

  return (
    <fieldset className={cn('min-w-0', className)}>
      <legend className="sr-only">Try-on mode</legend>
      <div className="inline-flex rounded-full border border-line bg-surface p-1">
        {MODES.map((mode) => {
          const selected = mode.value === value
          return (
            <label key={mode.value} className="relative pressable cursor-pointer">
              <input
                type="radio"
                name={name}
                value={mode.value}
                checked={selected}
                onChange={() => onChange(mode.value)}
                className="peer sr-only"
              />
              {selected && (
                <motion.span
                  aria-hidden="true"
                  layoutId={reduce ? undefined : `mode-pill-${name}`}
                  transition={SPRING}
                  className="absolute inset-0 rounded-full bg-ink"
                />
              )}
              <span
                className={cn(
                  'relative flex h-10 items-center gap-1.5 rounded-full px-4 text-small font-medium whitespace-nowrap',
                  'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                  selected ? 'text-canvas' : 'text-ink hover:bg-sunken',
                )}
              >
                {mode.label}
                <span aria-hidden="true" className={selected ? 'text-canvas/70' : 'text-subtle'}>
                  ·
                </span>
                <span className={cn('font-normal', selected ? 'text-canvas/80' : 'text-body')}>
                  {mode.detail}
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
