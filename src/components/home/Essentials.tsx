import { Reveal, RevealItem } from '@/components/motion'
import { ProductCard } from '@/components/product'
import { essentialSlugs } from '@/data/home'
import { getProductBySlug } from '@/lib'
import type { Product } from '@/data'
import { SectionHeader } from './SectionHeader'

/** The pieces most wardrobes start with: 2 × 2 on phones, three on tablets, four on desktop. */
export function Essentials() {
  const products = essentialSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((p): p is Product => p !== undefined)

  return (
    <section aria-labelledby="essentials-title" className="page-container section-y">
      <SectionHeader
        id="essentials-title"
        eyebrow="Wardrobe staples"
        title="The essentials"
        description="The pieces our customers come back for, in the colours that go with everything."
        action={{ label: 'Shop all', to: '/shop/all' }}
      />
      <Reveal
        as="ul"
        stagger
        className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4"
      >
        {products.map((product, i) => (
          <RevealItem as="li" key={product.id} className={i === 3 ? 'md:max-lg:hidden' : undefined}>
            <ProductCard product={product} />
          </RevealItem>
        ))}
      </Reveal>
    </section>
  )
}
