import { Check } from 'lucide-react'
import type { StudioStep } from '@/hooks/useTryOnStudio'
import { cn } from '@/lib/utils'

const STEPS: { step: StudioStep; label: string }[] = [
  { step: 1, label: 'Photo' },
  { step: 2, label: 'Garment' },
  { step: 3, label: 'Result' },
]

type MobileStepperProps = {
  step: StudioStep
  /** Steps the shopper can jump to (later steps need a photo first). */
  reachable: (step: StudioStep) => boolean
  onStep: (step: StudioStep) => void
  className?: string
}

/** Phones and tablets: Photo → Garment → Result, one step on screen at a time. */
export function MobileStepper({ step, reachable, onStep, className }: MobileStepperProps) {
  return (
    <nav aria-label="Try-on steps" className={className}>
      <ol className="grid grid-cols-3 gap-2">
        {STEPS.map((s) => {
          const current = s.step === step
          const done = s.step < step
          return (
            <li key={s.step}>
              <button
                type="button"
                aria-current={current ? 'step' : undefined}
                disabled={!reachable(s.step)}
                onClick={() => onStep(s.step)}
                className="group flex min-h-11 w-full flex-col justify-end gap-1.5 text-left disabled:cursor-not-allowed"
              >
                <span className="flex items-center gap-1.5 text-small font-medium">
                  <span
                    className={cn(
                      'flex size-5 items-center justify-center rounded-full text-[11px] tabular-nums',
                      current || done ? 'bg-ink text-canvas' : 'border border-line text-subtle',
                    )}
                  >
                    {done ? (
                      <Check aria-hidden="true" className="size-3" strokeWidth={3} />
                    ) : (
                      s.step
                    )}
                  </span>
                  <span className={current ? 'text-ink' : 'text-body group-disabled:text-subtle'}>
                    {s.label}
                  </span>
                  {done && <span className="sr-only">(done)</span>}
                </span>
                <span
                  aria-hidden="true"
                  className={cn('h-1 w-full rounded-full', current || done ? 'bg-ink' : 'bg-line')}
                />
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
