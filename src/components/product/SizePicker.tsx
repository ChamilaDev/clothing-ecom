import { CircleExclamationPoint } from 'lucide-react'
import { useId, type ReactNode, type Ref } from 'react'
import type { Size } from '@/data'
import { motion } from 'motion/react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { SPRING } from '@/lib/motion'
import { cn } from '@/lib/utils'

type SizePickerProps = {
  sizes: Size[]
  soldOut?: Size[]
  value: Size | null
  onChange: (size: Size) => void
  /** Shown under the sizes (e.g. "Pick a size first"), announced politely. */
  error?: string
  /** Rendered next to the legend, e.g. the size guide link. */
  aside?: ReactNode
  /** The fieldset, so the page can scroll to it and focus a size. */
  ref?: Ref<HTMLFieldSetElement>
}

/**
 * Native radio buttons styled as pills. Sold-out sizes stay visible (crossed out, disabled) so
 * shoppers can see the full range.
 */
export function SizePicker({
  sizes,
  soldOut = [],
  value,
  onChange,
  error,
  aside,
  ref,
}: SizePickerProps) {
  const name = useId()
  const errorId = useId()
  const wide = sizes.some((s) => s.length > 3)
  const reduce = useReducedMotion()

  return (
    // The aside sits outside the fieldset: inside one, `top: 0` starts below the legend.
    <div className="relative">
      <fieldset ref={ref} aria-describedby={error ? errorId : undefined} className="scroll-mt-32">
        <legend className="flex min-h-11 items-center text-small font-medium text-ink">
          Size{value && <span className="font-normal text-body">: {value}</span>}
        </legend>

        <div
          className={cn(
            'mt-1 grid gap-2',
            wide ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-4 sm:grid-cols-6',
          )}
        >
          {sizes.map((size) => {
            const out = soldOut.includes(size)
            return (
              <label
                key={size}
                className={cn('relative pressable', out ? 'cursor-not-allowed' : 'cursor-pointer')}
              >
                <input
                  type="radio"
                  name={name}
                  value={size}
                  checked={value === size}
                  disabled={out}
                  onChange={() => onChange(size)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    'flex h-12 items-center justify-center rounded-input border px-2 text-small font-medium tabular-nums',
                    'peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink',
                    'relative peer-checked:border-ink peer-checked:text-canvas',
                    out
                      ? 'border-line bg-sunken text-subtle line-through'
                      : cn(
                          'bg-surface text-ink hover:border-ink',
                          error ? 'border-sale' : 'border-line',
                        ),
                  )}
                >
                  {/* The ink fill slides from the old size to the new one (spring). */}
                  {value === size && (
                    <motion.span
                      aria-hidden="true"
                      layoutId={reduce ? undefined : `size-fill-${name}`}
                      transition={SPRING}
                      className="absolute -inset-px rounded-input bg-ink"
                    />
                  )}
                  <span className="relative">
                    {size}
                    {out && <span className="sr-only"> (sold out)</span>}
                  </span>
                </span>
              </label>
            )
          })}
        </div>

        <p id={errorId} aria-live="polite" className="empty:hidden">
          {error && (
            <span className="mt-3 flex items-center gap-2 text-small text-sale">
              <CircleExclamationPoint aria-hidden="true" className="size-4 shrink-0" />
              {error}
            </span>
          )}
        </p>
      </fieldset>
      {aside && <div className="absolute top-0 right-0">{aside}</div>}
    </div>
  )
}
