import type { ReactNode } from 'react'

type FilterSectionProps = {
  legend: string
  /** Short summary next to the legend, e.g. the selected price range. */
  aside?: ReactNode
  children: ReactNode
}

/** A fieldset with a label-style legend, separated from the next section by a hairline. */
export function FilterSection({ legend, aside, children }: FilterSectionProps) {
  return (
    <fieldset className="border-t border-line py-6 first:border-t-0 first:pt-0">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <legend className="float-left text-label text-ink">{legend}</legend>
        {aside && <span className="text-small text-subtle tabular-nums">{aside}</span>}
      </div>
      {children}
    </fieldset>
  )
}
