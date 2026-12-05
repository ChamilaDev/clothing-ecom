import { Check, PersonStanding } from 'lucide-react'
import { cn } from '@/lib/utils'

type StageEmptyProps = {
  hasPhoto: boolean
  hasGarment: boolean
}

/** The stage before a photo is chosen: an outline frame with the three steps ticked off. */
export function StageEmpty({ hasPhoto, hasGarment }: StageEmptyProps) {
  const steps = [
    { label: 'Pick a model or add your photo', done: hasPhoto },
    { label: 'Choose a garment', done: hasGarment },
    { label: 'Press Generate try-on', done: false },
  ]
  return (
    <div className="flex size-full flex-col items-center justify-center rounded-panel-lg border-2 border-dashed border-ink/15 bg-surface/60 p-6 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-ai-soft text-ai">
        <PersonStanding aria-hidden="true" className="size-10" strokeWidth={1.5} />
      </span>
      <p className="mt-5 text-h4 text-ink">Your try-on appears here</p>
      <p className="mt-1 max-w-64 text-small text-body">
        See any garment on a model in a few seconds.
      </p>
      <ol className="mt-6 space-y-2.5 text-left text-small">
        {steps.map((step, i) => (
          <li key={step.label} className="flex items-center gap-3">
            <span
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold tabular-nums',
                step.done ? 'bg-ink text-canvas' : 'border border-line bg-surface text-subtle',
              )}
            >
              {step.done ? (
                <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
              ) : (
                i + 1
              )}
            </span>
            <span className={step.done ? 'text-ink' : 'text-body'}>
              {step.label}
              {step.done && <span className="sr-only"> (done)</span>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
