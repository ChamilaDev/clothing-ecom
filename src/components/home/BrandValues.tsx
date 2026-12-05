import { Leaf, RotateCcw, Ruler, Shirt } from 'lucide-react'
import { Reveal, RevealItem } from '@/components/motion'
import { brandValues } from '@/data/home'

const ICONS = [Leaf, Ruler, RotateCcw, Shirt]

/** Four short promises in a row (two by two on phones), between hairlines. */
export function BrandValues() {
  return (
    <section aria-labelledby="values-title" className="page-container pb-16 md:pb-24">
      <h2 id="values-title" className="sr-only">
        Why shop with us
      </h2>
      <Reveal
        as="ul"
        stagger
        className="grid grid-cols-2 gap-x-6 gap-y-10 border-y border-line py-10 md:py-12 lg:grid-cols-4"
      >
        {brandValues.map((value, i) => {
          const Icon = ICONS[i] ?? Leaf
          return (
            <RevealItem as="li" key={value.title}>
              <Icon aria-hidden="true" className="size-6 text-ink" strokeWidth={1.5} />
              <h3 className="mt-4 text-h4">{value.title}</h3>
              <p className="mt-2 max-w-xs text-small text-body">{value.text}</p>
            </RevealItem>
          )
        })}
      </Reveal>
    </section>
  )
}
