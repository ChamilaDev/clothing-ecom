import { ChevronLeft, ChevronRight, Rotate3d } from 'lucide-react'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { ImageWithFallback } from '@/components/ui'
import { ANGLES, type Angle, type AngleImages } from '@/data'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { gsap, useGSAP } from '@/lib/gsap'
import { Draggable } from '@/lib/gsapDrag'
import { DURATION } from '@/lib/motion'
import { cn } from '@/lib/utils'

const N = ANGLES.length
const LABELS: Record<Angle, string> = { front: 'Front', left: 'Left', back: 'Back', right: 'Right' }
/** Wrap any whole or fractional position into 0…N. */
const wrap = (n: number) => ((n % N) + N) % N
const indexOf = (angle: Angle) => ANGLES.indexOf(angle)
const angleAt = (n: number) => ANGLES[wrap(Math.round(n))] ?? 'front'

/**
 * Paints rotation `r` (in angles: 0 front, 1 left, 2 back, 3 right, 4 front again…). The angle
 * below `r` is fully opaque and the next one fades in over it, so a crossfade never shows the
 * background through. Reduced motion: only the nearest angle, no crossfade.
 */
function paint(root: HTMLElement, r: number, reduce: boolean) {
  const layers = root.querySelectorAll<HTMLElement>('[data-angle-layer]')
  const base = reduce ? wrap(Math.round(r)) : wrap(Math.floor(r))
  const next = (base + 1) % N
  const t = reduce ? 0 : r - Math.floor(r)
  layers.forEach((layer, i) => {
    layer.style.opacity = i === base ? '1' : i === next ? String(t) : '0'
    layer.style.zIndex = i === base ? '1' : i === next ? '2' : '0'
  })
}

type TurntableProps = {
  /** One result image per angle. */
  images: AngleImages
  /** Placeholder tint and caption while the images don't exist yet. */
  tint?: string
  label: string
  value: Angle
  onChange: (angle: Angle) => void
  /** Show the "Drag to spin" hint (until the first drag). */
  showHint: boolean
  onFirstSpin: () => void
  /** Who is wearing what, for the accessible name, e.g. "Kai wearing the Pima Crew Tee". */
  name: string
  className?: string
}

/**
 * The 360° result: four angle images in a drag-to-spin turntable.
 *
 * A GSAP Draggable on an invisible proxy turns horizontal drags into a rotation (a third of
 * the width per angle; right = the next angle), and InertiaPlugin carries a flick on and snaps
 * to the nearest angle. The images crossfade as it turns (opacity only). Arrow buttons, the
 * angle pills (`value`) and the arrow keys turn it the short way round. On mount it plays one
 * quick spin to show it can turn. Reduced motion: no momentum or intro spin, angles change
 * instantly.
 *
 * The spin surface is a focusable `role="slider"` (its value is the angle); the arrow buttons
 * sit beside it, not inside, so the slider has no interactive children.
 */
export function Turntable({
  images,
  tint,
  label,
  value,
  onChange,
  showHint,
  onFirstSpin,
  name,
  className,
}: TurntableProps) {
  const root = useRef<HTMLDivElement>(null)
  const proxy = useRef<HTMLDivElement>(null)
  /** Current rotation, tweened directly (never React state: it changes every frame). */
  const rot = useRef({ v: indexOf(value) })
  /** The whole rotation it is resting at or turning towards (mid-tween `rot` is fractional). */
  const goal = useRef(indexOf(value))
  const reduce = useReducedMotion()
  const latest = useRef({ value, onChange, onFirstSpin })
  useEffect(() => {
    latest.current = { value, onChange, onFirstSpin }
  })

  // Dragging, with momentum.
  useGSAP(
    () => {
      const el = root.current
      const px = proxy.current
      if (!el || !px) return
      paint(el, rot.current.v, reduce)

      let step = 1
      const settle = () => {
        const r = Math.round(rot.current.v)
        rot.current.v = r
        goal.current = r
        paint(el, r, reduce)
        const angle = angleAt(r)
        if (angle !== latest.current.value) latest.current.onChange(angle)
      }
      const follow = () => {
        rot.current.v = drag.x / step
        paint(el, rot.current.v, reduce)
      }
      const [drag] = Draggable.create(px, {
        type: 'x',
        trigger: el,
        inertia: !reduce,
        minimumMovement: 4,
        cursor: 'grab',
        activeCursor: 'grabbing',
        snap: reduce ? undefined : { x: (x: number) => Math.round(x / step) * step },
        onPress: () => {
          gsap.killTweensOf(rot.current)
          step = Math.max(el.offsetWidth / 3, 60)
          gsap.set(px, { x: rot.current.v * step })
          drag.update()
        },
        onDragStart: () => latest.current.onFirstSpin(),
        onDrag: follow,
        onThrowUpdate: follow,
        onThrowComplete: settle,
        onRelease: () => {
          if (!drag.isThrowing) settle()
        },
      }) as [Draggable]
      return () => drag.kill()
    },
    { scope: root, dependencies: [reduce] },
  )

  // Intro: one quick turn (front → full circle → front) as the result appears.
  useGSAP(
    () => {
      const el = root.current
      if (!el) return
      gsap.from(el, { opacity: 0, duration: DURATION.base, ease: 'enter' })
      if (reduce) return
      goal.current = rot.current.v
      rot.current.v -= N
      gsap.to(rot.current, {
        v: rot.current.v + N,
        duration: 1.4,
        ease: 'move',
        onUpdate: () => paint(el, rot.current.v, false),
      })
    },
    { scope: root },
  )

  // Pills, arrow buttons and keys: turn to `value` the short way round.
  useEffect(() => {
    const el = root.current
    if (!el) return
    const target = indexOf(value)
    if (wrap(goal.current) === target) return
    const r = rot.current.v
    let delta = wrap(target - r)
    if (delta > N / 2) delta -= N
    const end = Math.round(r + delta)
    goal.current = end
    if (reduce) {
      gsap.killTweensOf(rot.current)
      rot.current.v = end
      paint(el, end, true)
      return
    }
    const tween = gsap.to(rot.current, {
      v: end,
      duration: 0.45,
      ease: 'move',
      overwrite: true,
      onUpdate: () => paint(el, rot.current.v, false),
    })
    return () => {
      tween.kill()
    }
  }, [value, reduce])

  const turn = (by: number) => onChange(ANGLES[wrap(indexOf(value) + by)] ?? 'front')
  const onKeyDown = (event: KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowRight: () => turn(1),
      ArrowUp: () => turn(1),
      ArrowLeft: () => turn(-1),
      ArrowDown: () => turn(-1),
      Home: () => onChange('front'),
      End: () => onChange(ANGLES[N - 1] ?? 'right'),
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  const arrow =
    'absolute top-1/2 z-10 flex size-11 -translate-y-1/2 pressable items-center justify-center rounded-full bg-surface/90 text-ink shadow-[0_6px_20px_-8px_rgb(20_19_18/0.4)] hover:bg-surface'

  return (
    <div
      data-turntable
      className={cn('relative isolate overflow-hidden rounded-panel-lg bg-placeholder', className)}
    >
      <div
        ref={root}
        role="slider"
        tabIndex={0}
        aria-label={`360° view: ${name}. Drag or use the arrow keys to turn.`}
        aria-valuemin={0}
        aria-valuemax={N - 1}
        aria-valuenow={indexOf(value)}
        aria-valuetext={`${LABELS[value]} view`}
        onKeyDown={onKeyDown}
        className="absolute inset-0 touch-pan-y outline-offset-[-4px] select-none"
      >
        {ANGLES.map((angle) => (
          <div
            key={angle}
            data-angle-layer={angle}
            className="pointer-events-none absolute inset-0 opacity-0 will-change-[opacity]"
          >
            <ImageWithFallback
              src={images[angle]}
              alt=""
              decorative
              label={`${label} · ${LABELS[angle]}`}
              tint={tint}
              ratio="3/4"
              loading="eager"
              rounded={false}
              className="h-full"
            />
          </div>
        ))}
        <div ref={proxy} aria-hidden="true" className="invisible absolute size-0" />

        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-4 left-4 z-10 inline-flex h-7 items-center gap-1.5 rounded-full bg-ai px-3 text-[11px] leading-none font-semibold tracking-[0.1em] text-white uppercase"
        >
          <Rotate3d className="size-3.5" />
          360° · {LABELS[value]}
        </span>
        <span
          aria-hidden="true"
          data-spin-hint
          className={cn(
            'pointer-events-none absolute bottom-12 left-1/2 z-10 inline-flex h-9 -translate-x-1/2 items-center gap-2 rounded-full bg-ink/85 px-4 text-small font-medium whitespace-nowrap text-canvas',
            'transition-opacity duration-slow ease-exit',
            showHint ? 'opacity-100' : 'opacity-0',
          )}
        >
          <Rotate3d className="size-4" />
          Drag to spin 360°
        </span>
      </div>

      <button
        type="button"
        aria-label="Turn to the previous angle"
        onClick={() => turn(-1)}
        className={cn(arrow, 'left-3')}
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
      </button>
      <button
        type="button"
        aria-label="Turn to the next angle"
        onClick={() => turn(1)}
        className={cn(arrow, 'right-3')}
      >
        <ChevronRight aria-hidden="true" className="size-5" />
      </button>
    </div>
  )
}
