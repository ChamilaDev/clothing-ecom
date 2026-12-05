import { ChevronsLeftRight, Rotate3d } from 'lucide-react'
import { useId, useRef, useState, type CSSProperties, type Ref } from 'react'
import { ImageWithFallback, type AspectRatio } from '@/components/ui'
import { gsap, MEDIA, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { cn } from '@/lib/utils'

type Side = {
  src?: string
  alt: string
  /** Placeholder caption and tint while the image doesn't exist yet. */
  label?: string
  tint?: string
}

type BeforeAfterProps = {
  before: Side
  after: Side
  /** Divider position in % from the left. Left of it shows "before", right shows "after". */
  position?: number
  ratio?: AspectRatio
  /**
   * Glide the divider back and forth on a slow loop (30% ↔ 70%). Pauses off screen and while
   * the pointer is over it; off with reduced motion.
   */
  autoWipe?: boolean
  /** Show the "360° view" chip. */
  spin?: boolean
  /** Visually hidden description of the comparison. */
  caption: string
  /** Load eagerly when above the fold. */
  priority?: boolean
  /**
   * Let the shopper drag the divider (pointer, touch or arrow keys). A native range input
   * covers the figure: it carries the value, keyboard and screen reader support.
   */
  interactive?: boolean
  /** Accessible name of the slider (interactive only). */
  sliderLabel?: string
  /** The figure, e.g. for a reveal animation that sets `--wipe` on it. */
  ref?: Ref<HTMLElement>
  className?: string
}

const chip =
  'pointer-events-none absolute inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-[11px] leading-none font-semibold tracking-[0.1em] uppercase'

/**
 * Moves an element right by `--wipe` % of the figure (or left, for the counter-move).
 * `--wipe` is GSAP's; without it (never animated, or reverted) the `--wipe-rest` position applies.
 */
const follow = 'translate-x-[calc(var(--wipe,var(--wipe-rest))*1%)]'
const counter = 'translate-x-[calc(var(--wipe,var(--wipe-rest))*-1%)]'

/**
 * Before/after pair: "after" shows to the right of the divider. The divider position is the
 * `--wipe` variable (0–100) on the figure, and only transforms follow it: the "after" layer
 * (overflow hidden) moves right while the image inside moves back left by the same amount, so
 * the image stays put and only its visible edge travels. `interactive` adds dragging.
 */
export function BeforeAfter({
  before,
  after,
  position = 50,
  ratio = '3/4',
  autoWipe = false,
  spin = false,
  caption,
  priority = false,
  interactive = false,
  sliderLabel = 'Compare before and after',
  ref,
  className,
}: BeforeAfterProps) {
  const loading = priority ? 'eager' : 'lazy'
  const figure = useRef<HTMLElement>(null)
  const [dragged, setDragged] = useState(position)
  const rest = interactive ? dragged : position
  const sliderId = useId()

  const setFigure = (node: HTMLElement | null) => {
    figure.current = node
    if (typeof ref === 'function') ref(node)
    else if (ref) ref.current = node
  }

  useGSAP(
    () => {
      const el = figure.current
      if (!autoWipe || !el) return
      const mm = gsap.matchMedia()
      mm.add(MEDIA.motion, () => {
        gsap.set(el, { '--wipe': position })
        const loop = gsap
          .timeline({ repeat: -1, defaults: { ease: 'sine.inOut' } })
          .to(el, { '--wipe': 70, duration: 1.25 })
          .to(el, { '--wipe': 30, duration: 2.5 }, '+=0.6')
          .to(el, { '--wipe': 50, duration: 1.25 }, '+=0.6')
          .pause()

        let inView = false
        let hovered = false
        const sync = () => {
          if (inView && !hovered) loop.play()
          else loop.pause()
        }
        ScrollTrigger.create({
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            inView = self.isActive
            sync()
          },
        })
        const enter = () => {
          hovered = true
          sync()
        }
        const leave = () => {
          hovered = false
          sync()
        }
        el.addEventListener('pointerenter', enter)
        el.addEventListener('pointerleave', leave)
        return () => {
          el.removeEventListener('pointerenter', enter)
          el.removeEventListener('pointerleave', leave)
        }
      })
    },
    { scope: figure, dependencies: [autoWipe, position] },
  )

  return (
    <figure
      ref={setFigure}
      data-autowipe={autoWipe || undefined}
      data-compare={interactive || undefined}
      style={{ '--wipe-rest': rest } as CSSProperties}
      className={cn('group/compare relative isolate overflow-hidden rounded-panel-lg', className)}
    >
      <ImageWithFallback
        src={before.src}
        alt={before.alt}
        label={before.label}
        tint={before.tint}
        ratio={ratio}
        loading={loading}
        rounded={false}
      />

      <div data-wipe-layer className={cn('absolute inset-0 overflow-hidden', follow)}>
        <div className={cn('absolute inset-0', counter)}>
          <ImageWithFallback
            src={after.src}
            alt={after.alt}
            label={after.label}
            tint={after.tint}
            ratio={ratio}
            loading={loading}
            rounded={false}
            showCaption={false}
            className="h-full"
          />
        </div>
      </div>

      {/* Divider + handle */}
      <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0', follow)}>
        <div className="absolute inset-y-0 left-0 w-0.5 -translate-x-1/2 bg-surface">
          <span
            className={cn(
              'absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full bg-surface text-ink shadow-[0_6px_20px_-6px_rgb(20_19_18/0.35)]',
              interactive &&
                'group-has-[input:focus-visible]/compare:outline-2 group-has-[input:focus-visible]/compare:outline-offset-2 group-has-[input:focus-visible]/compare:outline-ink',
            )}
          >
            <ChevronsLeftRight className="size-5" />
          </span>
        </div>
      </div>

      <span aria-hidden="true" className={cn(chip, 'top-4 left-4 bg-surface/90 text-ink')}>
        Before
      </span>
      <span aria-hidden="true" className={cn(chip, 'top-4 right-4 bg-surface/90 text-ink')}>
        After
      </span>
      {spin && (
        <span aria-hidden="true" className={cn(chip, 'right-4 bottom-4 bg-ai text-white')}>
          <Rotate3d className="size-3.5" />
          360° view
        </span>
      )}

      {interactive && (
        <>
          <label htmlFor={sliderId} className="sr-only">
            {sliderLabel}
          </label>
          {/* Invisible, full cover: drag anywhere; vertical swipes still scroll the page. */}
          <input
            id={sliderId}
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(dragged)}
            aria-valuetext={`${Math.round(100 - dragged)}% after`}
            onChange={(event) => {
              setDragged(Number(event.target.value))
              // A reveal may have left an inline --wipe: the shopper's value wins from now on.
              figure.current?.style.removeProperty('--wipe')
            }}
            className="absolute inset-0 z-10 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0"
          />
        </>
      )}

      <figcaption className="sr-only">{caption}</figcaption>
    </figure>
  )
}
