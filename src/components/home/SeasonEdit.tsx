import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Reveal, RevealItem } from '@/components/motion'
import { ProductImage } from '@/components/product'
import { Button } from '@/components/ui'
import { seasonEdit } from '@/data/home'
import { formatPrice, getCurrentPrice, getProductBySlug } from '@/lib'

/**
 * A seasonal story on a sunken band: copy and a button, next to two products from the edit
 * (one worn, one laid flat). Stacks on phones, text first.
 */
export function SeasonEdit() {
  const pieces = seasonEdit.pieces.flatMap(({ productSlug, colourSlug, view }) => {
    const product = getProductBySlug(productSlug)
    const colour = product?.colours.find((c) => c.slug === colourSlug)
    return product && colour ? [{ product, colour, view }] : []
  })

  return (
    <section aria-labelledby="edit-title" className="bg-sunken section-y">
      <div className="page-container grid items-center gap-10 lg:grid-cols-12 lg:gap-6">
        <Reveal className="lg:col-span-4">
          <p className="text-label text-subtle">{seasonEdit.eyebrow}</p>
          <h2 id="edit-title" className="mt-3 text-h1">
            {seasonEdit.title}
          </h2>
          <p className="mt-4 max-w-md text-lead">{seasonEdit.text}</p>
          <Button asChild size="lg" className="mt-8">
            <Link to={seasonEdit.cta.to}>
              {seasonEdit.cta.label}
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </Reveal>

        <Reveal
          as="ul"
          stagger
          className="grid grid-cols-2 gap-4 md:gap-6 lg:col-span-7 lg:col-start-6"
        >
          {pieces.map(({ product, colour, view }, i) => (
            <RevealItem as="li" key={product.id} className={i === 1 ? 'mt-10 md:mt-16' : undefined}>
              <Link to={`/product/${product.slug}?colour=${colour.slug}`} className="group block">
                <span className="block overflow-hidden rounded-card">
                  <ProductImage
                    product={product}
                    colour={colour}
                    index={view}
                    sizes="(min-width: 1024px) 28vw, 45vw"
                    className="transition-transform duration-slow ease-enter motion-safe:group-hover:scale-[1.03]"
                  />
                </span>
                <span className="mt-3 block text-small font-medium text-ink group-hover:underline">
                  {product.name}
                </span>
                <span className="block text-small text-body">
                  {colour.name} · {formatPrice(getCurrentPrice(product))}
                </span>
              </Link>
            </RevealItem>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
