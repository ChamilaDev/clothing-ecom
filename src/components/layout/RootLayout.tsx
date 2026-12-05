import { AnimatePresence, MotionConfig } from 'motion/react'
import { useLocation, useOutlet } from 'react-router'
import { PageTransition, pageKey, SmoothScroll, useSaveScrollPosition } from '@/components/motion'
import { PromoStrip } from './PromoStrip'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

export function RootLayout() {
  const location = useLocation()
  const outlet = useOutlet()
  const page = pageKey(location.pathname)
  useSaveScrollPosition()

  return (
    // reducedMotion="user": a safety net so any Motion animation drops transforms for
    // reduced-motion users, even where a component forgets to check useReducedMotion.
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <div className="flex min-h-dvh flex-col bg-background">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-input focus:bg-surface focus:px-4 focus:py-3 focus:text-ink"
        >
          Skip to content
        </a>
        <PromoStrip />
        <SiteHeader />
        <main id="main" tabIndex={-1} className="flex-1 outline-none">
          <AnimatePresence mode="wait">
            <PageTransition key={page} page={page}>
              {outlet}
            </PageTransition>
          </AnimatePresence>
        </main>
        <SiteFooter />
      </div>
    </MotionConfig>
  )
}
