import type { ReactNode } from 'react'

type StyleguideSectionProps = {
  id: string
  title: string
  description?: string
  children: ReactNode
}

export function StyleguideSection({ id, title, description, children }: StyleguideSectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-24 border-t border-line py-12 md:py-16"
    >
      <div className="mb-8 max-w-prose">
        <h2 id={`${id}-title`} className="text-h2">
          {title}
        </h2>
        {description && <p className="mt-3 text-copy">{description}</p>}
      </div>
      {children}
    </section>
  )
}

type SpecimenProps = {
  label: string
  children: ReactNode
}

/** A small caption above an example. */
export function Specimen({ label, children }: SpecimenProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-label text-subtle">{label}</p>
      {children}
    </div>
  )
}
