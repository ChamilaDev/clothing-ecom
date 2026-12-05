import { memo } from 'react'
import { SectionHeader } from '@/components/home'
import { Reveal, RevealItem } from '@/components/motion'
import type { Product } from '@/data'
import { getRelatedProducts } from '@/lib'
import { ProductCard } from './ProductCard'

/** Four products that pair with this one, preferring other categories (see getRelatedProducts). */
export const CompleteTheLook = memo(function CompleteTheLook({ product }: { product: Product }) {
  const related = getRelatedProducts(product, 4)
  if (related.length === 0) return null

  return (
    <section aria-labelledby="complete-title" className="page-container section-t">
      <SectionHeader
        id="complete-title"
        eyebrow="Pairs well with"
        title="Complete the look"
        action={{ label: 'Shop all', to: '/shop/all' }}
      />
      <Reveal
        as="ul"
        stagger
        className="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4"
      >
        {related.map((p) => (
          <RevealItem as="li" key={p.id}>
            <ProductCard product={p} />
          </RevealItem>
        ))}
      </Reveal>
    </section>
  )
})
