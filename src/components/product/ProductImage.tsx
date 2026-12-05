import { ImageWithFallback } from '@/components/ui'
import type { AspectRatio } from '@/components/ui'
import type { Colour, Product } from '@/data'

type ProductImageProps = {
  product: Product
  /** Which colour to show. Defaults to the product's first colour. */
  colour?: Colour
  /** Which photo, in PHOTO_VIEWS order: 0 front, 1 back, 2 detail, 3 worn. */
  index?: number
  /** Name of the view (e.g. "Back") added to the alt text and caption, for galleries. */
  viewLabel?: string
  ratio?: AspectRatio
  loading?: 'lazy' | 'eager'
  sizes?: string
  /** Show the placeholder caption ("Name · Colour"). Turn off for small thumbnails. */
  showCaption?: boolean
  /** Hide from screen readers when nearby text already names the product. */
  decorative?: boolean
  className?: string
}

/**
 * A product photo, or (until photos exist) a placeholder tinted with the colour's hex and
 * captioned "Name · Colour".
 */
export function ProductImage({
  product,
  colour = product.colours[0],
  index = 0,
  viewLabel,
  ratio = '4/5',
  loading,
  sizes,
  showCaption,
  decorative,
  className,
}: ProductImageProps) {
  const base = colour ? `${product.name} in ${colour.name}` : product.name
  const alt = viewLabel ? `${base}, ${viewLabel.toLowerCase()} view` : base
  const label = [product.name, colour?.name, viewLabel].filter(Boolean).join(' · ')

  return (
    <ImageWithFallback
      src={colour?.images[index]}
      alt={alt}
      label={label}
      tint={colour?.hex}
      ratio={ratio}
      loading={loading}
      sizes={sizes}
      showCaption={showCaption}
      decorative={decorative}
      className={className}
    />
  )
}
