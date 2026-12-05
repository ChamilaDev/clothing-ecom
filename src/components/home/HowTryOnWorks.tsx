import { ImageUp, Rotate3d, Shirt, Sparkles, type LucideIcon } from 'lucide-react'
import { useRef } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui'
import { tryOnSteps } from '@/data/home'
import { gsap, MEDIA, useGSAP } from '@/lib/gsap'
import { DISTANCE, DURATION, STAGGER } from '@/lib/motion'
import { SectionHeader } from './SectionHeader'

const stepIcons: LucideIcon[] = [ImageUp, Shirt, Rotate3d]

/**
 * Three steps of the try-on flow. AI-blue panels mark it as an AI feature.
 *
 * Motion: on a desktop tall enough, the section pins for about one screen of scrolling while a
 * progress line fills and steps 2 and 3 light up in turn (scrubbed). Elsewhere, and with
 * reduced motion, the steps simply stagger in (fade only with reduced motion).
 */
export function HowTryOnWorks() {
  const scope = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(
        { pinnable: MEDIA.pinnable, motion: MEDIA.motion, reduce: MEDIA.reduce },
        (context) => {
          const { pinnable, motion } = context.conditions as Record<string, boolean>
          const steps = gsap.utils.toArray<HTMLElement>('[data-step]')
          const panels = gsap.utils.toArray<HTMLElement>('[data-step-panel]')

          if (pinnable && motion) {
            const timeline = gsap.timeline({
              defaults: { ease: 'none' },
              scrollTrigger: {
                trigger: scope.current,
                pin: true,
                start: 'top top',
                end: '+=100%',
                scrub: 0.4,
                anticipatePin: 1,
              },
            })
            timeline.fromTo('[data-step-progress]', { scaleX: 0 }, { scaleX: 1, duration: 3 }, 0)
            steps.slice(1).forEach((step, i) => {
              const at = 0.8 + i
              timeline
                .fromTo(
                  step,
                  { opacity: 0.3, y: 16 },
                  { opacity: 1, y: 0, duration: 0.6, ease: 'enter' },
                  at,
                )
                .fromTo(
                  panels[i + 1] ?? [],
                  { scale: 0.96 },
                  { scale: 1, duration: 0.6, ease: 'enter' },
                  at,
                )
            })
            return
          }

          gsap.from(steps, {
            opacity: 0,
            y: motion ? DISTANCE.reveal : 0,
            duration: DURATION.slow,
            stagger: STAGGER,
            ease: 'enter',
            scrollTrigger: { trigger: '[data-steps]', start: 'top 88%', once: true },
          })
        },
      )
    },
    { scope },
  )

  return (
    <section ref={scope} aria-labelledby="how-title" className="page-container section-t">
      <SectionHeader
        id="how-title"
        eyebrow={
          <span className="inline-flex items-center gap-1.5 text-ai">
            <Sparkles aria-hidden="true" className="size-3.5" />
            AI Try-On
          </span>
        }
        title="See it on you in three steps"
        description="No changing room, no guesswork. Our demo works offline; your own photo is only sent if you choose live mode."
      />

      {/* Progress through the steps: fills while the section is pinned (desktop only). */}
      <div aria-hidden="true" className="mb-8 hidden h-0.5 overflow-hidden bg-ai-soft lg:block">
        <div data-step-progress className="h-full origin-left bg-ai" />
      </div>

      <ol data-steps className="grid gap-8 md:grid-cols-3 md:gap-6">
        {tryOnSteps.map((step, i) => {
          const Icon = stepIcons[i] ?? Sparkles
          return (
            <li
              data-step
              key={step.title}
              className="grid grid-cols-[5rem_1fr] items-start gap-5 md:grid-cols-1 md:gap-6"
            >
              <div
                data-step-panel
                className="relative isolate flex aspect-square items-center justify-center overflow-hidden rounded-card bg-ai-soft md:aspect-[3/2] md:rounded-panel"
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-0 -z-10 bg-[radial-gradient(var(--color-ai)_1px,transparent_1px)] bg-size-[14px_14px] opacity-15"
                />
                <span className="flex size-12 items-center justify-center rounded-full bg-surface text-ai md:size-16">
                  <Icon aria-hidden="true" className="size-6 md:size-7" />
                </span>
              </div>
              <div>
                <p className="text-label text-ai">Step {String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 text-h3">{step.title}</h3>
                <p className="mt-2 max-w-sm text-copy">{step.text}</p>
              </div>
            </li>
          )
        })}
      </ol>

      <div className="mt-10 md:mt-14">
        <Button asChild variant="ai" size="lg">
          <Link to="/try-on">
            <Sparkles aria-hidden="true" />
            Open the Try-On Studio
          </Link>
        </Button>
      </div>
    </section>
  )
}
