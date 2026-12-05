import { animate } from 'motion'
import { useLayoutEffect, useRef } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { formatPrice } from '@/lib/format'
import { EASE } from '@/lib/motion'

type AnimatedNumberProps = {
  value: number
  /** Formats each frame; money by default. Pass a stable (module-level) function. */
  format?: (value: number) => string
  className?: string
}

/**
 * A number that counts from its old value to the new one (400ms) when it changes. Reduced
 * motion: changes instantly.
 *
 * React renders the final text; before paint the effect rewinds that same text node to the
 * old value and counts it forward (changing `nodeValue`, never replacing the node, so React's
 * own updates still land on it).
 */
export function AnimatedNumber({ value, format = formatPrice, className }: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const shown = useRef<number | null>(null)
  const reduce = useReducedMotion()

  useLayoutEffect(() => {
    const text = ref.current?.firstChild
    const from = shown.current
    shown.current = value
    if (!(text instanceof Text) || from === null || from === value || reduce) return

    text.nodeValue = format(from)
    const controls = animate(from, value, {
      duration: 0.4,
      ease: EASE.enter,
      onUpdate: (latest) => {
        shown.current = latest
        text.nodeValue = format(latest)
      },
      onComplete: () => {
        shown.current = value
        text.nodeValue = format(value)
      },
    })
    return () => {
      controls.stop()
      text.nodeValue = format(value)
    }
  }, [value, format, reduce])

  return (
    <span ref={ref} data-animated-number={value} className={className}>
      {format(value)}
    </span>
  )
}
