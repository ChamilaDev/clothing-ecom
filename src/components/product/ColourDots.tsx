import type { Colour } from '@/data'
import { cn } from '@/lib/utils'

type ColourDotsProps = {
  colours: Colour[]
  /** Dots shown before collapsing the rest into "+N". */
  max?: number
  className?: string
}

/** Small swatches of the available colours. Screen readers get one sentence instead of dots. */
export function ColourDots({ colours, max = 4, className }: ColourDotsProps) {
  const shown = colours.slice(0, max)
  const extra = colours.length - shown.length
  const summary = `${colours.length} ${colours.length === 1 ? 'colour' : 'colours'}: ${colours
    .map((c) => c.name)
    .join(', ')}`

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <span className="sr-only">{summary}</span>
      <ul aria-hidden="true" className="flex items-center gap-1.5">
        {shown.map((colour) => (
          <li
            key={colour.slug}
            title={colour.name}
            className="size-3 rounded-full ring-1 ring-ink/15 ring-inset"
            style={{ backgroundColor: colour.hex }}
          />
        ))}
      </ul>
      {extra > 0 && (
        <span aria-hidden="true" className="text-[11px] leading-none text-subtle">
          +{extra}
        </span>
      )}
    </div>
  )
}
