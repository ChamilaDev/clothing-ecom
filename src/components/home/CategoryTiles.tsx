import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { Reveal, RevealItem } from '@/components/motion'
import { ProductImage } from '@/components/product'
import { categoryLabels } from '@/data'
import { categoryTiles } from '@/data/home'
import { getByCategory, getProductBySlug } from '@/lib'
import { SectionHeader } from './SectionHeader'

/** Five category tiles: a swipeable row below `lg`, a five-column grid above. */
export function CategoryTiles() {
  return (
    <section aria-labelledby="categories-title" className="page-container">
      <SectionHeader
        id="categories-title"
        eyebrow="The collection"
        title="Shop by category"
        action={{ label: 'View everything', to: '/shop/all' }}
      />

      <Reveal
        as="ul"
        stagger
        className="-mx-(--gutter) flex snap-x snap-mandatory scroll-px-(--gutter) [scrollbar-width:none] gap-4 overflow-x-auto px-(--gutter) pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {categoryTiles.map((tile) => {
          const cover = getProductBySlug(tile.coverSlug)
          const count = getByCategory(tile.category).length
          return (
            <RevealItem
              as="li"
              key={tile.category}
              className="w-[62%] shrink-0 snap-start sm:w-[40%] md:w-[30%] lg:w-auto"
            >
              <Link to={`/shop/${tile.category}`} className="group flex flex-col gap-3">
                {cover && (
                  <ProductImage product={cover} ratio="3/4" decorative showCaption={false} />
                )}
                <span className="flex items-start justify-between gap-2">
                  <span className="flex flex-col">
                    <span className="text-h4 font-heading text-ink underline-offset-4 group-hover:underline">
                      {categoryLabels[tile.category]}
                    </span>
                    <span className="text-small text-subtle">{count} pieces</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-ink transition-transform duration-fast group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                  />
                </span>
              </Link>
            </RevealItem>
          )
        })}
      </Reveal>
    </section>
  )
}
