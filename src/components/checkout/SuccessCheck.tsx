import { useRef } from 'react'
import { gsap, MEDIA, useGSAP } from '@/lib/gsap'
import { DURATION } from '@/lib/motion'

/**
 * The green check on /order/success. The circle scales in, then the tick draws itself
 * (GSAP DrawSVG). DrawSVG animates the stroke rather than a transform: a deliberate exception
 * for one small SVG, drawn once (docs/PLAN.md, Animation plan). Reduced motion: a plain fade.
 */
export function SuccessCheck() {
  const scope = useRef<HTMLSpanElement>(null)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add({ motion: MEDIA.motion, reduce: MEDIA.reduce }, (context) => {
        const { reduce } = context.conditions as { reduce: boolean }
        if (reduce) {
          gsap.from(scope.current, { opacity: 0, duration: DURATION.base, ease: 'enter' })
          return
        }
        gsap
          .timeline({ defaults: { ease: 'enter' } })
          .from(scope.current, { scale: 0.6, opacity: 0, duration: DURATION.base })
          .from('[data-check-tick]', { drawSVG: '0%', duration: 0.4 }, '-=0.05')
      })
    },
    { scope },
  )

  return (
    <span
      ref={scope}
      data-success-check
      className="flex size-16 items-center justify-center rounded-full bg-success text-white"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-8"
      >
        <path data-check-tick d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  )
}
