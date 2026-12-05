import { motion, useInView, type Variants } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ProductMiniCard } from '@/components/product'
import type { Product } from '@/data'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { DURATION, EASE, STAGGER } from '@/lib/motion'

type StylistChatProps = {
  question: string
  reply: string
  picks: Product[]
}

/** Sequence steps: nothing → question → typing → reply → product cards. */
const QUESTION = 1
const TYPING = 2
const REPLY = 3
const CARDS = 4

/** When each step starts after the chat scrolls into view, in ms (about 2s in all). */
const SCHEDULE: [number, number][] = [
  [QUESTION, 150],
  [TYPING, 600],
  [REPLY, 1500],
  [CARDS, 1800],
]

const bubble: Variants = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE.enter } },
}

const cards: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: STAGGER } },
}

/**
 * The mock conversation in the stylist teaser. When it enters the view it plays once: your
 * question, a typing indicator, the stylist's reply, then the product cards one by one.
 * All text is in the page from the start (only hidden visually), so screen readers can read it
 * at any time. Reduced motion: no typing indicator; everything shows at once.
 */
export function StylistChat({ question, reply, picks }: StylistChatProps) {
  const ref = useRef<HTMLOListElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.4 })
  const reduce = useReducedMotion()
  const [played, setPlayed] = useState(0)

  useEffect(() => {
    if (!inView || reduce) return
    const timers = SCHEDULE.map(([step, at]) => window.setTimeout(() => setPlayed(step), at))
    return () => timers.forEach((timer) => window.clearTimeout(timer))
  }, [inView, reduce])

  const step = reduce ? CARDS : played
  const state = (from: number) => (step >= from ? 'shown' : 'hidden')

  return (
    <ol ref={ref} data-chat-step={step} className="flex flex-col gap-4 pt-5">
      <motion.li
        initial={false}
        variants={bubble}
        animate={state(QUESTION)}
        className="max-w-[85%] self-end rounded-[1.25rem] rounded-br-md bg-canvas px-4 py-3 text-small text-ink"
      >
        <span className="sr-only">You: </span>
        {question}
      </motion.li>
      <li className="relative flex max-w-[95%] flex-col gap-3">
        {/* Typing indicator, over the spot where the reply will appear. */}
        <motion.span
          aria-hidden="true"
          data-typing
          initial={false}
          animate={
            step === TYPING ? { opacity: 1, y: 0 } : { opacity: 0, y: step < TYPING ? 8 : 0 }
          }
          transition={{ duration: DURATION.fast, ease: EASE.enter }}
          className="pointer-events-none absolute top-0 left-0 flex h-11 items-center gap-1 rounded-[1.25rem] rounded-bl-md bg-ai px-4"
        >
          {step === TYPING &&
            [0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 animate-typing rounded-full bg-white"
                style={{ animationDelay: `${dot * 150}ms` }}
              />
            ))}
        </motion.span>
        <motion.p
          initial={false}
          variants={bubble}
          animate={state(REPLY)}
          className="self-start rounded-[1.25rem] rounded-bl-md bg-ai px-4 py-3 text-small text-white"
        >
          <span className="sr-only">Stylist: </span>
          {reply}
        </motion.p>
        <motion.ul
          initial={false}
          variants={cards}
          animate={state(CARDS)}
          className="grid gap-3 sm:grid-cols-2"
        >
          {picks.map((product) => (
            <motion.li key={product.id} variants={bubble}>
              <ProductMiniCard product={product} tone="dark" />
            </motion.li>
          ))}
        </motion.ul>
      </li>
    </ol>
  )
}
