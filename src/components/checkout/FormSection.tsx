import type { ReactNode } from 'react'

type FormSectionProps = {
  step: number
  title: string
  description?: string
  children: ReactNode
}

/** A numbered group of fields: "1 Contact", "2 Delivery", "3 Payment". */
export function FormSection({ step, title, description, children }: FormSectionProps) {
  return (
    <fieldset className="border-t border-line pt-8 first:border-t-0 first:pt-0">
      <legend className="flex items-center gap-3 text-h4">
        <span
          aria-hidden="true"
          className="flex size-7 items-center justify-center rounded-full bg-ink text-small font-semibold text-canvas"
        >
          {step}
        </span>
        <span>
          <span className="sr-only">Step {step}: </span>
          {title}
        </span>
      </legend>
      {description && <p className="mt-2 text-small text-subtle">{description}</p>}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}
