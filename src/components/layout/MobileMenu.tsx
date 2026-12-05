import { ArrowRight, Menu, Sparkles, X } from 'lucide-react'
import { Dialog } from 'radix-ui'
import { Link } from 'react-router'
import { iconButtonVariants } from '@/components/ui'
import { mainNav, tryOnLink } from '@/data'
import { FEATURES } from '@/config/features'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'

const secondaryLinks = [
  ...(FEATURES.stylist ? [{ label: 'AI Stylist', to: '/stylist' }] : []),
  { label: 'Wishlist', to: '/wishlist' },
  { label: 'Your bag', to: '/cart' },
]

/** Hamburger + full-screen menu panel for screens below `lg`. Radix Dialog handles focus trap, Escape and scroll lock. */
export function MobileMenu() {
  return (
    <Dialog.Root>
      <Dialog.Trigger aria-label="Open menu" className={cn(iconButtonVariants(), 'lg:hidden')}>
        <Menu aria-hidden="true" />
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-canvas data-[state=closed]:animate-out data-[state=closed]:duration-fast data-[state=closed]:ease-exit data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:duration-base data-[state=open]:ease-enter data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-3 motion-reduce:data-[state=open]:slide-in-from-top-0 lg:hidden"
        >
          <Dialog.Title className="sr-only">Menu</Dialog.Title>

          {/* Top bar mirrors the header grid: close sits where the hamburger was, logo stays centred */}
          <div className="page-container grid h-(--header-h) shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4">
            <Dialog.Close aria-label="Close menu" className={iconButtonVariants()}>
              <X aria-hidden="true" />
            </Dialog.Close>
            <Dialog.Close asChild>
              <Logo className="justify-self-center" />
            </Dialog.Close>
          </div>

          <div className="page-container flex flex-1 flex-col gap-8 pt-4 pb-10">
            {/* AI Try-On, highlighted (when switched on) */}
            {FEATURES.aiTryOn && (
              <Dialog.Close asChild>
                <Link
                  to={tryOnLink.to}
                  className="group relative isolate flex items-center justify-between gap-4 overflow-hidden rounded-panel bg-ai-soft p-5 text-ai"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[radial-gradient(var(--color-ai)_1px,transparent_1px)] bg-size-[14px_14px] opacity-15"
                  />
                  <span className="flex flex-col gap-1">
                    <span className="flex items-center gap-2 text-h3">
                      <Sparkles aria-hidden="true" className="size-5" />
                      {tryOnLink.label}
                    </span>
                    <span className="text-small text-body">
                      See it on you, then spin it in 360°.
                    </span>
                  </span>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-ai text-white transition-transform duration-base group-hover:translate-x-1 motion-reduce:group-hover:translate-x-0">
                    <ArrowRight aria-hidden="true" className="size-5" />
                  </span>
                </Link>
              </Dialog.Close>
            )}

            <nav aria-label="Main">
              <ul className="border-t border-line">
                {mainNav.map((item) => (
                  <li key={item.to} className="border-b border-line">
                    <Dialog.Close asChild>
                      <Link
                        to={item.to}
                        className={cn(
                          'flex min-h-16 items-center justify-between text-h1',
                          item.sale ? 'text-sale' : 'text-ink',
                        )}
                      >
                        {item.label}
                        <ArrowRight aria-hidden="true" className="size-5 opacity-40" />
                      </Link>
                    </Dialog.Close>
                  </li>
                ))}
              </ul>
            </nav>

            <ul className="flex flex-col">
              {secondaryLinks.map((link) => (
                <li key={link.to}>
                  <Dialog.Close asChild>
                    <Link to={link.to} className="flex min-h-11 items-center text-copy text-ink">
                      {link.label}
                    </Link>
                  </Dialog.Close>
                </li>
              ))}
            </ul>

            <p className="mt-auto text-small text-subtle">
              Demo store: no sign-in, no real payments.
            </p>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
