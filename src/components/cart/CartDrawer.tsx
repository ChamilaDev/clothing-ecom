import { ShoppingBag, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Dialog } from 'radix-ui'
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { Button, IconButton, iconButtonVariants } from '@/components/ui'
import { AnimatedNumber } from '@/components/motion'
import { useBagBump, useCart, useReducedMotion } from '@/hooks'
import { DURATION, EASE, PANEL_SPRING } from '@/lib/motion'
import { useStore } from '@/store'
import { CartLineList } from './CartLineList'
import { DemoNote } from './DemoNote'
import { EmptyState } from './EmptyState'
import { FreeShippingProgress } from './FreeShippingProgress'

/**
 * The header bag icon and the drawer it opens. Open state lives in the store, so other parts of
 * the page (e.g. "View bag" after adding) can open it too. It closes on any route change.
 *
 * Motion: the panel slides in on a spring and leaves with a quick tween; removed lines
 * collapse (CartLineList); the subtotal counts to its new value; the badge bumps when an
 * Add to bag image lands. Reduced motion: fades only.
 */
export function CartDrawer() {
  const open = useStore((s) => s.cartOpen)
  const setOpen = useStore((s) => s.setCartOpen)
  const { lines, totals } = useCart()
  const { pathname } = useLocation()
  const bump = useBagBump(totals.itemCount)
  const reduce = useReducedMotion()
  const close = () => setOpen(false)

  useEffect(() => {
    setOpen(false)
  }, [pathname, setOpen])

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <IconButton label="Bag" count={totals.itemCount} bump={bump} data-bag-button>
          <ShoppingBag aria-hidden="true" />
        </IconButton>
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: { duration: DURATION.base, ease: EASE.enter } }}
                exit={{ opacity: 0, transition: { duration: DURATION.fast, ease: EASE.exit } }}
                className="fixed inset-0 z-50 bg-ink/40"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                data-drawer
                initial={reduce ? { opacity: 0 } : { x: '100%' }}
                animate={
                  reduce
                    ? { opacity: 1, transition: { duration: DURATION.base, ease: EASE.enter } }
                    : { x: 0, transition: PANEL_SPRING }
                }
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: DURATION.fast, ease: EASE.exit } }
                    : { x: '100%', transition: { duration: DURATION.fast, ease: EASE.exit } }
                }
                className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-canvas shadow-[-12px_0_40px_-12px_rgb(20_19_18/0.3)]"
              >
                <div className="flex h-(--header-h) shrink-0 items-center justify-between border-b border-line px-5">
                  <Dialog.Title className="flex items-baseline gap-2 text-h4 font-heading text-ink">
                    Your bag
                    {totals.itemCount > 0 && (
                      <span className="font-sans text-small font-normal text-subtle tabular-nums">
                        {totals.itemCount} {totals.itemCount === 1 ? 'item' : 'items'}
                      </span>
                    )}
                  </Dialog.Title>
                  <Dialog.Close aria-label="Close bag" className={iconButtonVariants()}>
                    <X aria-hidden="true" />
                  </Dialog.Close>
                </div>

                {lines.length === 0 ? (
                  <EmptyState
                    icon={ShoppingBag}
                    title="Your bag is empty"
                    actions={
                      <Button asChild>
                        <Link to="/shop/new" onClick={close}>
                          Start shopping
                        </Link>
                      </Button>
                    }
                    className="my-auto"
                  >
                    Pieces you add will wait here, even if you close the tab.
                  </EmptyState>
                ) : (
                  <>
                    <div className="flex-1 overflow-y-auto px-5">
                      <FreeShippingProgress totals={totals} className="border-b border-line py-5" />
                      <CartLineList lines={lines} variant="drawer" onNavigate={close} />
                    </div>

                    <div className="shrink-0 border-t border-line bg-canvas px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                      <dl className="flex items-baseline justify-between">
                        <dt className="text-copy font-medium text-ink">Subtotal</dt>
                        <dd className="text-h4 font-heading text-ink tabular-nums">
                          <AnimatedNumber value={totals.subtotal} />
                        </dd>
                      </dl>
                      <p className="mt-1 text-small text-subtle">
                        Shipping and promo codes are worked out at checkout.
                      </p>
                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <Button asChild variant="outline">
                          <Link to="/cart" onClick={close}>
                            View bag
                          </Link>
                        </Button>
                        <Button asChild>
                          <Link to="/checkout" onClick={close}>
                            Checkout
                          </Link>
                        </Button>
                      </div>
                      <DemoNote className="mt-4 justify-center" />
                    </div>
                  </>
                )}
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
