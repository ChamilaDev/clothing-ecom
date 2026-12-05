import type { ReactNode } from 'react'

type PlaceholderPageProps = {
  title: string
  route: string
  children?: ReactNode
}

/** Temporary stand-in used by every page until its real UI is built. */
export function PlaceholderPage({ title, route, children }: PlaceholderPageProps) {
  return (
    <section className="mx-auto w-full max-w-content px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-sm text-subtle">{route}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
      {children}
    </section>
  )
}
