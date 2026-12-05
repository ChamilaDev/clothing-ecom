import { Minus, Plus } from 'lucide-react'
import { MAX_QUANTITY } from '@/store'
import { cn } from '@/lib/utils'

type QuantityStepperProps = {
  value: number
  onChange: (value: number) => void
  /** Product name, for the button labels ("Decrease quantity of …"). */
  itemName: string
  className?: string
}

/**
 * − 2 + in a pill. Buttons are 44px touch targets; the count is announced politely when it
 * changes. Removing the line is a separate action, so − stops at 1.
 */
export function QuantityStepper({ value, onChange, itemName, className }: QuantityStepperProps) {
  const button =
    'flex size-11 items-center justify-center rounded-full text-ink hover:bg-sunken disabled:pointer-events-none disabled:text-line pressable focus-visible:-outline-offset-2'
  return (
    <div
      role="group"
      aria-label={`Quantity of ${itemName}`}
      className={cn(
        'inline-flex items-center rounded-full border border-line bg-surface',
        className,
      )}
    >
      <button
        type="button"
        aria-label={`Decrease quantity of ${itemName}`}
        disabled={value <= 1}
        onClick={() => onChange(value - 1)}
        className={button}
      >
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <span aria-live="polite" className="w-6 text-center text-small font-medium tabular-nums">
        {value}
      </span>
      <button
        type="button"
        aria-label={`Increase quantity of ${itemName}`}
        disabled={value >= MAX_QUANTITY}
        onClick={() => onChange(value + 1)}
        className={button}
      >
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  )
}
