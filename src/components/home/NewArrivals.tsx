import { Reveal, RevealItem } from '@/components/motion'
import { ProductCard } from '@/components/product'
import { getByCategory, sortProducts } from '@/lib'
import { SectionHeader } from './SectionHeader'

/** The four newest products: 2 × 2 on phones, a row of three on tablets, four on desktop. */
export function NewArrivals() {
  const latest = sortProducts(getByCategory('new'), 'newest').slice(0, 4)

  return (
    <section aria-labelledby="new-title" className="page-container section-y">
      <SectionHeader
        id="new-title"
        eyebrow="Just landed"
        title="New arrivals"
        action={{ label: 'Shop all new in', to: '/shop/new' }}
      />
      <Reveal
        as="ul"
        stagger
        className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4"
      >
        {latest.map((product, i) => (
          // Tablet shows 3 columns (docs/DESIGN.md §4), so the 4th card is hidden there only.
          <RevealItem as="li" key={product.id} className={i === 3 ? 'md:max-lg:hidden' : undefined}>
            <ProductCard product={product} />
          </RevealItem>
        ))}
      </Reveal>
    </section>
  )
}
