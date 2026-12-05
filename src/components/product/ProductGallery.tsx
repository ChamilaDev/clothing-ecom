import { useEffect, useRef, useState } from 'react'
import { PHOTO_VIEWS, type Colour, type Product } from '@/data'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { findGalleryImage, landOpenFlight } from '@/lib/flight'
import { cn } from '@/lib/utils'
import { ProductImage } from './ProductImage'

type ProductGalleryProps = {
  product: Product
  colour: Colour
}

/**
 * The colour's photos. Desktop: a large image with a column of thumbnails. Phones and tablets:
 * a swipeable row (CSS scroll snap) with dots, one photo at a time on phones; on tablets two, with the third peeking in. The parent remounts it per colour (via `key`),
 * so a colour change starts again at the front view.
 */
export function ProductGallery({ product, colour }: ProductGalleryProps) {
  const [active, setActive] = useState(0)
  const trackRef = useRef<HTMLUListElement>(null)
  const reduce = useReducedMotion()

  // Opened from a product card: grow the card image into the main photo (lib/flight).
  useEffect(() => landOpenFlight(product.slug, findGalleryImage), [product.slug])
  const views = PHOTO_VIEWS.slice(0, colour.images.length)
  const single = views.length < 2

  /** One slide's width plus the gap: a full screen on phones, half the row on tablets. */
  const step = (track: HTMLElement) => {
    const first = track.firstElementChild as HTMLElement | null
    const second = first?.nextElementSibling as HTMLElement | null
    return first && second ? second.offsetLeft - first.offsetLeft : track.clientWidth
  }

  const scrollTo = (i: number) => {
    const track = trackRef.current
    if (!track) return
    track.scrollTo({ left: i * step(track), behavior: reduce ? 'auto' : 'smooth' })
  }

  return (
    <div>
      {/* Desktop: thumbnails + main image */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-[5rem_1fr]">
        {/* One photo: no thumbnails, but the column stays so the photo lines up with the tabs. */}
        <ul aria-label="Photos" className={cn('flex flex-col gap-3', single && 'invisible')}>
          {views.map((view, i) => (
            <li key={view}>
              <button
                type="button"
                aria-label={`Show ${view.toLowerCase()} view`}
                aria-current={i === active}
                onClick={() => setActive(i)}
                className={cn(
                  'block w-full overflow-hidden rounded-input ring-offset-2 ring-offset-canvas transition-opacity duration-fast motion-reduce:transition-none',
                  i === active ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100',
                )}
              >
                <ProductImage
                  product={product}
                  colour={colour}
                  index={i}
                  showCaption={false}
                  decorative
                  sizes="80px"
                  className="rounded-input"
                />
              </button>
            </li>
          ))}
        </ul>
        <div aria-live="polite" data-gallery-image>
          <ProductImage
            key={active}
            product={product}
            colour={colour}
            index={active}
            loading="eager"
            sizes="(min-width: 1280px) 640px, 50vw"
            viewLabel={views[active]}
            className="animate-in duration-base ease-enter fade-in-0 motion-reduce:animate-none"
          />
        </div>
      </div>

      {/* Phones and tablets: swipe */}
      <div className="-mx-(--gutter) md:mx-0 lg:hidden">
        <ul
          ref={trackRef}
          aria-label="Photos, swipe for more"
          onScroll={(e) => {
            const el = e.currentTarget
            setActive(Math.round(el.scrollLeft / step(el)))
          }}
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto overscroll-x-contain md:gap-4"
        >
          {views.map((view, i) => (
            <li
              key={view}
              data-gallery-image
              className={cn('w-full shrink-0 snap-start', single ? 'md:w-2/3' : 'md:w-[46%]')}
            >
              <ProductImage
                product={product}
                colour={colour}
                index={i}
                loading={i < 2 ? 'eager' : 'lazy'}
                sizes="(min-width: 768px) 50vw, 100vw"
                viewLabel={view}
                className="rounded-none md:rounded-card"
              />
            </li>
          ))}
        </ul>
        <div className={cn('mt-1 flex justify-center md:hidden', single && 'hidden')}>
          {views.map((view, i) => (
            <button
              key={view}
              type="button"
              aria-label={`Show ${view.toLowerCase()} view`}
              aria-current={i === active}
              onClick={() => scrollTo(i)}
              className="group flex size-11 items-center justify-center"
            >
              <span
                className={cn(
                  'block size-2 rounded-full transition-transform duration-fast motion-reduce:transition-none',
                  i === active ? 'scale-125 bg-ink' : 'bg-line group-hover:bg-subtle',
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
