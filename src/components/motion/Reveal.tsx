import { motion, type Variants } from 'motion/react'
import type { ReactNode } from 'react'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { DISTANCE, DURATION, EASE, STAGGER } from '@/lib/motion'

type RevealTag = 'div' | 'section' | 'ul' | 'ol' | 'li' | 'article' | 'header' | 'figure'

type RevealProps = {
  /** Element to render. Use `as="ul"` with `<RevealItem as="li">` to keep list markup valid. */
  as?: RevealTag
  /**
   * Reveal the direct `<RevealItem>` children one after another instead of the whole block.
   * `true` = 80ms apart (STAGGER); a number sets the gap in seconds.
   */
  stagger?: boolean | number
  /** Extra wait before starting, in seconds. */
  delay?: number
  className?: string
  id?: string
  'aria-labelledby'?: string
  'aria-label'?: string
  children: ReactNode
}

/** Start a little before the element is fully in view; play once. */
const VIEWPORT = { once: true, amount: 0.15, margin: '0px 0px -8% 0px' } as const

function itemVariants(reduce: boolean, delay = 0): Variants {
  return {
    hidden: { opacity: 0, y: reduce ? 0 : DISTANCE.reveal },
    shown: {
      opacity: 1,
      y: 0,
      transition: { duration: DURATION.slow, ease: EASE.enter, delay },
    },
  }
}

/** Motion component per tag, looked up (not created) at render. One signature keeps props simple. */
const TAGS = {
  div: motion.div,
  section: motion.section,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  article: motion.article,
  header: motion.header,
  figure: motion.figure,
} as Record<RevealTag, typeof motion.div>

/**
 * Fades content in and slides it up 24px as it scrolls into view (once). With `stagger`, its
 * `<RevealItem>` children follow one another instead. Reduced motion: opacity only.
 *
 * Don't wrap above-the-fold content (heroes, page titles, the product gallery): nothing on the
 * first screen should wait to appear.
 */
export function Reveal({ as = 'div', stagger = false, delay = 0, children, ...rest }: RevealProps) {
  const reduce = useReducedMotion()
  const Comp = TAGS[as]

  if (stagger === false) {
    return (
      <Comp
        initial="hidden"
        whileInView="shown"
        viewport={VIEWPORT}
        variants={itemVariants(reduce, delay)}
        {...rest}
      >
        {children}
      </Comp>
    )
  }

  const gap = stagger === true ? STAGGER : stagger
  return (
    <Comp
      initial="hidden"
      whileInView="shown"
      viewport={VIEWPORT}
      variants={{
        hidden: {},
        shown: { transition: { staggerChildren: gap, delayChildren: delay } },
      }}
      {...rest}
    >
      {children}
    </Comp>
  )
}

type RevealItemProps = {
  as?: RevealTag
  className?: string
  children: ReactNode
}

/** One child of a staggered `<Reveal>`. It takes its timing from the parent. */
export function RevealItem({ as = 'div', children, className }: RevealItemProps) {
  const reduce = useReducedMotion()
  const Comp = TAGS[as]
  return (
    <Comp variants={itemVariants(reduce)} className={className}>
      {children}
    </Comp>
  )
}

Reveal.Item = RevealItem
