import { Sparkles } from 'lucide-react'
import { useRef, useState, type Ref } from 'react'
import { Button, ImageWithFallback } from '@/components/ui'
import type { TryOnStudio } from '@/hooks/useTryOnStudio'
import { prefersReducedMotion } from '@/hooks/useReducedMotion'
import { FLIGHT_SKIP } from '@/lib/flight'
import { gsap, useGSAP } from '@/lib/gsap'
import { DURATION } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { AngleTabs } from './AngleTabs'
import { BeforeAfter } from './BeforeAfter'
import { ScanOverlay } from './ScanOverlay'
import { SCAN_MESSAGES } from './scanMessages'
import { StageEmpty } from './StageEmpty'
import { Turntable } from './Turntable'

type StageProps = {
  studio: TryOnStudio
  headingRef?: Ref<HTMLHeadingElement>
  className?: string
}

const chip =
  'pointer-events-none absolute top-4 left-4 inline-flex h-7 items-center rounded-full bg-surface/90 px-3 text-[11px] leading-none font-semibold tracking-[0.1em] text-ink uppercase'

/** Scan length in seconds: about 2.6 s, shorter and without the sweep for reduced motion. */
const SCAN = { motion: 2.6, reduce: 1.5 }

/**
 * The centre of the studio: a 3:4 frame on a dotted canvas, sized to the space it has.
 *
 * - No photo: an empty state with the three steps.
 * - Photo, no result: the photo with a "Before" chip and a hint.
 * - Scanning: the photo under ScanOverlay. A GSAP timeline sweeps the line, steps the messages
 *   and fills the bar, then calls `finishScan`.
 * - 360° result: the drag-to-spin Turntable, with the angle pills below.
 * - Quick result: a draggable before/after. On each new run a second timeline wipes it open: the
 *   divider runs from 100 to 0 (all "after"), holds, then settles at 50. Pressing on the
 *   slider during the reveal jumps to its end. Reduced motion: a fade.
 *
 * The frame is the flight source for Add to bag (`data-gallery-image`).
 */
export function Stage({ studio, headingRef, className }: StageProps) {
  const { model, product, look, angle, scanning, hasResult, hasPhoto, run } = studio
  const frame = useRef<HTMLDivElement>(null)
  const reveal = useRef<gsap.core.Timeline | null>(null)
  const [message, setMessage] = useState(0)

  // The scan.
  useGSAP(
    () => {
      if (!scanning) return
      const reduce = prefersReducedMotion()
      const total = reduce ? SCAN.reduce : SCAN.motion
      const tl = gsap.timeline({ onComplete: studio.finishScan })
      tl.call(() => setMessage(0), [], 0)
        .call(() => setMessage(1), [], total * 0.35)
        .call(() => setMessage(2), [], total * 0.7)
        .fromTo(
          '[data-scan-tint]',
          { opacity: 0 },
          { opacity: 1, duration: DURATION.base, ease: 'enter' },
          0,
        )
        .fromTo(
          '[data-scan-progress]',
          { scaleX: 0 },
          { scaleX: 1, duration: total, ease: 'none' },
          0,
        )
      if (!reduce) {
        tl.fromTo(
          '[data-scan-line]',
          { y: 0 },
          {
            y: () => frame.current?.offsetHeight ?? 0,
            duration: total / 2,
            ease: 'sine.inOut',
            repeat: 1,
            yoyo: true,
          },
          0,
        )
      }
    },
    { scope: frame, dependencies: [scanning] },
  )

  // The reveal, once per finished scan.
  useGSAP(
    () => {
      const figure = frame.current?.querySelector<HTMLElement>('[data-compare]')
      if (run === 0 || !figure) return
      if (prefersReducedMotion()) {
        gsap.from(figure, { opacity: 0, duration: DURATION.base, ease: 'enter' })
        return
      }
      reveal.current = gsap
        .timeline({ onComplete: () => figure.style.removeProperty('--wipe') })
        .fromTo(figure, { '--wipe': 100 }, { '--wipe': 0, duration: 0.6, ease: 'move' })
        .to(figure, { '--wipe': 50, duration: DURATION.slow, ease: 'enter' }, '+=0.35')
    },
    { scope: frame, dependencies: [run] },
  )

  const skipReveal = () => {
    if (reveal.current?.isActive()) reveal.current.progress(1)
  }

  const photo =
    studio.source === 'upload'
      ? { src: studio.uploads.front, alt: 'Your photo', label: 'Your photo' }
      : model
        ? {
            src: model.photos[angle],
            alt: `${model.name}, ${model.description}`,
            label: `${model.name} · original`,
          }
        : undefined
  const demoColour = product.colours[0]
  const garmentLabel = `${product.name} · ${demoColour?.name ?? ''}`

  const live = scanning
    ? SCAN_MESSAGES[message]
    : hasResult && model
      ? `Try-on ready: ${model.name} wearing the ${product.name}. ${studio.mode === '360' ? 'Drag or use the arrow keys to turn the 360° view.' : 'Drag the slider to compare.'}`
      : ''

  return (
    <section
      aria-labelledby="stage-heading"
      className={cn('flex min-h-0 flex-col rounded-panel bg-sunken', className)}
    >
      <h2
        id="stage-heading"
        ref={headingRef}
        tabIndex={-1}
        className="flex items-center gap-2.5 px-5 pt-4 text-h4 outline-offset-4 lg:sr-only"
      >
        <span
          aria-hidden="true"
          className="flex size-6 items-center justify-center rounded-full bg-ink text-[12px] font-semibold text-canvas"
        >
          3
        </span>
        <span className="sr-only">Step 3: </span>
        Result
      </h2>

      {/* Dotted canvas; on desktop the frame fits its height (container query units). */}
      <div className="flex min-h-0 flex-1 items-center justify-center bg-[radial-gradient(rgb(20_19_18/0.09)_1px,transparent_1px)] bg-size-[18px_18px] p-4 sm:p-6 lg:[container-type:size]">
        <div
          ref={frame}
          data-gallery-image
          data-stage={scanning ? 'scanning' : hasResult ? 'result' : hasPhoto ? 'ready' : 'empty'}
          onPointerDownCapture={skipReveal}
          onKeyDownCapture={skipReveal}
          className="relative aspect-[3/4] w-full max-w-md lg:w-[min(100cqw,75cqh)] lg:max-w-none"
        >
          {!hasPhoto ? (
            <StageEmpty hasPhoto={hasPhoto} hasGarment />
          ) : hasResult && model && look && studio.mode === '360' ? (
            <Turntable
              key={run}
              images={look.results}
              tint={demoColour?.hex}
              label={`${model.name} · ${garmentLabel}`}
              value={angle}
              onChange={studio.setAngle}
              showHint={!studio.spun}
              onFirstSpin={studio.markSpun}
              name={`${model.name} wearing the ${product.name} in ${demoColour?.name ?? ''}, AI try-on`}
              className="size-full shadow-[0_24px_60px_-30px_rgb(20_19_18/0.45)]"
            />
          ) : hasResult && model && look ? (
            <BeforeAfter
              key={run}
              interactive
              priority
              ratio="3/4"
              className="size-full shadow-[0_24px_60px_-30px_rgb(20_19_18/0.45)]"
              before={{
                src: model.photos[angle],
                alt: `${model.name} before the try-on`,
                label: `${model.name} · original`,
              }}
              after={{
                src: look.results[angle],
                alt: `${model.name} wearing the ${product.name} in ${demoColour?.name ?? ''}, AI try-on`,
                label: `${model.name} · ${garmentLabel}`,
                tint: demoColour?.hex,
              }}
              sliderLabel="Compare before and after the try-on"
              caption={`AI try-on, ${angle} view. Left of the divider: ${model.name} as photographed. Right: wearing the ${product.name}.`}
            />
          ) : (
            <div className="relative size-full overflow-hidden rounded-panel-lg shadow-[0_24px_60px_-30px_rgb(20_19_18/0.45)]">
              <ImageWithFallback
                src={photo?.src}
                alt={photo?.alt ?? ''}
                label={photo?.label}
                ratio="3/4"
                loading="eager"
                rounded={false}
                className="h-full"
              />
              <span aria-hidden="true" {...{ [FLIGHT_SKIP]: '' }} className={chip}>
                Before
              </span>
              {scanning ? (
                <ScanOverlay message={message} />
              ) : (
                <p
                  {...{ [FLIGHT_SKIP]: '' }}
                  className="absolute inset-x-4 bottom-4 flex animate-in items-start gap-2 rounded-card bg-surface/95 px-4 py-3 text-small text-ink duration-base fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none"
                >
                  <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ai" />
                  {studio.source === 'upload'
                    ? 'Try-on with your own photo comes with live mode; pick a demo model to see a result now.'
                    : `Ready: ${model?.name} in the ${product.name}. Press Generate try-on.`}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Toolbar: angles (360° results), summary and Generate (desktop; phones use the bar). */}
      <div className="flex flex-wrap items-center justify-center gap-3 px-4 pb-4 lg:justify-between lg:px-5">
        {studio.mode === '360' && hasResult ? (
          <AngleTabs value={angle} onChange={studio.setAngle} />
        ) : (
          <p className="text-small text-body max-lg:hidden">
            {model && studio.source === 'model' ? `${model.name} · ` : ''}
            {product.name} · {studio.colour.name}
          </p>
        )}
        <Button
          variant="ai"
          size="lg"
          onClick={studio.generate}
          disabled={!studio.canGenerate}
          className="max-lg:hidden"
        >
          <Sparkles aria-hidden="true" />
          {scanning ? 'Generating…' : hasResult ? 'Generate again' : 'Generate try-on'}
        </Button>
      </div>

      <p aria-live="polite" className="sr-only">
        {live}
      </p>
    </section>
  )
}
