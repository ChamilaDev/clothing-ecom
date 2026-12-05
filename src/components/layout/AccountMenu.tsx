import { User } from 'lucide-react'
import { DropdownMenu } from 'radix-ui'
import { Link } from 'react-router'
import { iconButtonVariants } from '@/components/ui'
import { FEATURES } from '@/config/features'
import { cn } from '@/lib/utils'

const accountLinks = [
  { label: 'Wishlist', to: '/wishlist' },
  ...(FEATURES.aiTryOn ? [{ label: 'Saved try-on looks', to: '/wishlist#looks' }] : []),
  { label: 'Your bag', to: '/cart' },
]

/** Account dropdown. There are no real accounts in this demo, so it links to the browser-saved areas. */
export function AccountMenu() {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger aria-label="Account" className={cn(iconButtonVariants())}>
        <User aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-50 w-64 rounded-panel border border-line bg-surface p-2 shadow-[0_12px_40px_-12px_rgb(20_19_18/0.25)] data-[state=closed]:animate-out data-[state=closed]:duration-fast data-[state=closed]:ease-exit data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:duration-base data-[state=open]:ease-enter data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1 motion-reduce:data-[state=open]:slide-in-from-top-0"
        >
          <DropdownMenu.Label className="px-3 pt-2 pb-3">
            <span className="block text-label text-ink">Demo store</span>
            <span className="mt-1 block text-small text-subtle">
              No sign-in needed. Your picks are saved in this browser.
            </span>
          </DropdownMenu.Label>
          <DropdownMenu.Separator className="mx-1 mb-1 h-px bg-line" />
          {accountLinks.map((link) => (
            <DropdownMenu.Item key={link.to} asChild>
              <Link
                to={link.to}
                className="flex min-h-11 items-center rounded-input px-3 text-small text-ink outline-none data-highlighted:bg-sunken"
              >
                {link.label}
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
