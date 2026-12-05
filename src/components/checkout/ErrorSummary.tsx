import { CircleExclamationPoint } from 'lucide-react'
import type { Ref } from 'react'

type ErrorSummaryProps = {
  errors: { id: string; label: string; message: string }[]
  /** The heading, focused after a failed submit so screen readers read the list. */
  ref?: Ref<HTMLHeadingElement>
}

/**
 * Shown above the form after a failed submit: how many fields need fixing, with links that
 * jump to each one (GOV.UK error-summary pattern).
 */
export function ErrorSummary({ errors, ref }: ErrorSummaryProps) {
  if (errors.length === 0) return null
  return (
    <div className="rounded-panel border-2 border-sale bg-surface p-5">
      <h2 ref={ref} tabIndex={-1} className="flex items-center gap-2 text-h4 text-ink outline-none">
        <CircleExclamationPoint aria-hidden="true" className="size-5 shrink-0 text-sale" />
        {errors.length === 1 ? 'Check 1 field' : `Check ${errors.length} fields`}
      </h2>
      <ul className="mt-3 grid gap-x-6 sm:grid-cols-2">
        {errors.map((error) => (
          <li key={error.id}>
            <a
              href={`#${error.id}`}
              onClick={(event) => {
                // Focus the field itself (a plain anchor jump only scrolls).
                event.preventDefault()
                const field = document.getElementById(error.id)
                field?.focus()
                field?.scrollIntoView({ block: 'center' })
              }}
              className="inline-flex min-h-11 items-center text-small text-sale underline underline-offset-4"
            >
              {error.label}: {error.message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
