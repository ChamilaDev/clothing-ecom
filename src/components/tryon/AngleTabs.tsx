import { ANGLES, type Angle } from '@/data'
import { cn } from '@/lib/utils'

const LABELS: Record<Angle, string> = { front: 'Front', left: 'Left', back: 'Back', right: 'Right' }

type AngleTabsProps = {
  value: Angle
  onChange: (angle: Angle) => void
  className?: string
}

/** The four views of a 360° result. */
export function AngleTabs({ value, onChange, className }: AngleTabsProps) {
  return (
    <div
      role="group"
      aria-label="View angle"
      className={cn('flex gap-1 rounded-full bg-surface p-1', className)}
    >
      {ANGLES.map((angle) => (
        <button
          key={angle}
          type="button"
          aria-pressed={angle === value}
          onClick={() => onChange(angle)}
          className={cn(
            'h-11 min-w-14 pressable rounded-full px-3 text-[13px] font-medium',
            angle === value ? 'bg-ink text-canvas' : 'text-ink hover:bg-sunken',
          )}
        >
          {LABELS[angle]}
        </button>
      ))}
    </div>
  )
}
