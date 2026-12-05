import { isDark, mixHex, readableOn } from '@/lib/color'
import { cn } from '@/lib/utils'

const ratioClass = {
  '4/5': 'aspect-[4/5]',
  '3/4': 'aspect-[3/4]',
  '16/9': 'aspect-video',
  '3/2': 'aspect-[3/2]',
  '1/1': 'aspect-square',
} as const

type AspectRatio = keyof typeof ratioClass

type ImagePlaceholderProps = {
  /** Aspect ratio from docs/DESIGN.md §5: product 4/5, category and try-on 3/4, editorial 3/2. */
  ratio?: AspectRatio
  /** Short caption, e.g. "Overshirt · Sand". Also used as the accessible name. */
  label?: string
  /** Hide from screen readers when nearby text already describes the image. */
  decorative?: boolean
  /**
   * Hex colour to tint the block with (e.g. the product's first colour), so a catalog of
   * placeholders still looks varied. Mixed 45% into the neutral placeholder tone.
   */
  tint?: string
  /** Show the caption in the corner. Turn off for small thumbnails. */
  showCaption?: boolean
  rounded?: boolean
  className?: string
}

const PLACEHOLDER = '#E4E0D8'
const TINT_AMOUNT = 0.45

/** Neutral stand-in for an image: flat block, faint wordmark, small caption. */
function ImagePlaceholder({
  ratio = '4/5',
  label,
  decorative = false,
  tint,
  showCaption = true,
  rounded = true,
  className,
}: ImagePlaceholderProps) {
  const background = tint ? mixHex(tint, PLACEHOLDER, TINT_AMOUNT) : PLACEHOLDER
  // Caption stays at 4.5:1 or better whatever the tint: subtle, then ink, then canvas.
  const captionColour = readableOn(background, ['#5E5A55', '#141312', '#F4F2EE'])
  const dark = isDark(background)

  const a11y = decorative
    ? ({ 'aria-hidden': true } as const)
    : ({ role: 'img', 'aria-label': label ?? 'Image coming soon' } as const)

  return (
    <div
      {...a11y}
      data-slot="image-placeholder"
      className={cn(
        '@container relative w-full overflow-hidden select-none',
        ratioClass[ratio],
        rounded && 'rounded-card',
        className,
      )}
      style={{ backgroundColor: background }}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 flex items-center justify-center pl-[0.24em] font-heading text-[clamp(0.75rem,9cqw,3.5rem)] font-semibold tracking-logo whitespace-nowrap @max-[7rem]:hidden',
          dark ? 'text-white/[0.12]' : 'text-ink/[0.07]',
        )}
      >
        HUE &amp; CO
      </span>
      {label && showCaption && (
        <span
          aria-hidden="true"
          className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate text-[11px] leading-none font-medium tracking-[0.12em] uppercase"
          style={{ color: captionColour }}
        >
          {label}
        </span>
      )}
    </div>
  )
}

export { ImagePlaceholder }
export type { AspectRatio, ImagePlaceholderProps }
