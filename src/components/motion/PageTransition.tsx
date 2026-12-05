import { motion, useIsPresent } from 'motion/react'
import { useContext, useEffect, useState, type ReactNode } from 'react'
import { UNSAFE_LocationContext } from 'react-router'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { ScrollTrigger } from '@/lib/gsap'
import { DISTANCE, DURATION, EASE } from '@/lib/motion'
import { useRouteScroll } from './scrollManager'

/**
 * The first page of a visit appears without the enter animation (nothing waits on load).
 * Set per page here rather than with `<AnimatePresence initial={false}>`, which would also
 * skip the initial state of every Motion child (scroll reveals would start visible).
 */
let firstPage = true

type PageTransitionProps = {
  /** Which page this is (the AnimatePresence key); see `pageKey`. */
  page: string
  children: ReactNode
}

/**
 * One page inside the layout's <AnimatePresence mode="wait">. The old page fades out (fast);
 * then the new one fades in while rising 12px (base). Reduced motion: fades only.
 *
 * While leaving, the page keeps seeing the location it was rendered for, so it doesn't flash
 * the next URL's state (e.g. the shop resetting its filters) during the fade.
 */
export function PageTransition({ page, children }: PageTransitionProps) {
  const present = useIsPresent()
  const reduce = useReducedMotion()
  const location = useContext(UNSAFE_LocationContext)
  const [held, setHeld] = useState(location)
  const [skipEnter] = useState(() => firstPage)
  useEffect(() => {
    firstPage = false
  }, [])
  if (present && held !== location) setHeld(location)

  useRouteScroll(page, present)

  return (
    <motion.div
      initial={skipEnter ? false : { opacity: 0, y: reduce ? 0 : DISTANCE.page }}
      animate={{ opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASE.enter } }}
      exit={{ opacity: 0, transition: { duration: DURATION.fast, ease: EASE.exit } }}
      // ScrollTriggers created while the page was still rising measured it 12px low.
      onAnimationComplete={() => {
        if (present) ScrollTrigger.refresh()
      }}
    >
      <UNSAFE_LocationContext.Provider value={present ? location : held}>
        {children}
      </UNSAFE_LocationContext.Provider>
    </motion.div>
  )
}
