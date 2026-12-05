import { useState } from 'react'
import { hasImage } from '@/lib/images'
import { cn } from '@/lib/utils'
import { ImagePlaceholder, type AspectRatio } from './image-placeholder'

/** Intrinsic size per ratio, for width/height attributes (prevents layout shift). */
const intrinsic: Record<AspectRatio, { width: number; height: number }> = {
  '4/5': { width: 800, height: 1000 },
  '3/4': { width: 768, height: 1024 },
  '16/9': { width: 1600, height: 900 },
  '3/2': { width: 1200, height: 800 },
  '1/1': { width: 800, height: 800 },
}

const ratioClass: Record<AspectRatio, string> = {
  '4/5': 'aspect-[4/5]',
  '3/4': 'aspect-[3/4]',
  '16/9': 'aspect-video',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
}

type ImageWithFallbackProps = {
  src?: string
  alt: string
  ratio?: AspectRatio
  /** Placeholder caption when the image is missing. Defaults to `alt`. */
  label?: string
  /** Placeholder tint when the image is missing, e.g. the product colour's hex. */
  tint?: string
  /** Show the placeholder caption. Turn off for small thumbnails. */
  showCaption?: boolean
  /** Hide from screen readers (empty alt) when nearby text already says what it is. */
  decorative?: boolean
  /** `eager` for above-the-fold images (hero, first product image). */
  loading?: 'lazy' | 'eager'
  sizes?: string
  rounded?: boolean
  className?: string
}

/**
 * Shows the image if the file exists in /public, otherwise (or if it fails to load) a tinted
 * <ImagePlaceholder>. Never renders a broken image.
 */
export function ImageWithFallback({
  src,
  alt,
  ratio = '4/5',
  label,
  tint,
  showCaption = true,
  decorative = false,
  loading = 'lazy',
  sizes,
  rounded = true,
  className,
}: ImageWithFallbackProps) {
  const [failedSrc, setFailedSrc] = useState<string>()

  if (!hasImage(src) || failedSrc === src) {
    return (
      <ImagePlaceholder
        ratio={ratio}
        label={label ?? alt}
        tint={tint}
        showCaption={showCaption}
        decorative={decorative}
        rounded={rounded}
        className={className}
      />
    )
  }

  return (
    <img
      src={src}
      alt={decorative ? '' : alt}
      {...intrinsic[ratio]}
      loading={loading}
      decoding="async"
      sizes={sizes}
      onError={() => setFailedSrc(src)}
      className={cn(
        'w-full bg-placeholder object-cover',
        ratioClass[ratio],
        rounded && 'rounded-card',
        className,
      )}
    />
  )
}
