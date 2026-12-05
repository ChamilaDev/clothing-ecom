import { Heart, Search } from 'lucide-react'
import { CartDrawer } from '@/components/cart'
import { IconLink } from '@/components/ui'
import { useScrolled } from '@/hooks'
import { cn } from '@/lib/utils'
import { AccountMenu } from './AccountMenu'
import { DesktopNav } from './DesktopNav'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { FEATURES } from '@/config/features'
import { TryOnPill } from './TryOnPill'

/**
 * Sticky header. Transparent at the top; once the page scrolls, a blurred canvas layer and a
 * hairline fade in (opacity only).
 *
 * Phone:   [menu][search]   HUE & CO   [bag]
 * Tablet:  [menu][search]   HUE & CO   [wishlist][account][bag]
 * Desktop: HUE & CO  nav…              [search][account][wishlist][bag]
 * (With the AI Try-On switched on, its pill sits before the icons from tablet up.)
 */
export function SiteHeader() {
  const scrolled = useScrolled()

  return (
    <header className="sticky top-0 z-40">
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 border-b border-line bg-canvas/80 backdrop-blur-md transition-opacity duration-base',
          scrolled ? 'opacity-100' : 'opacity-0',
        )}
      />

      <div className="relative page-container grid h-(--header-h) grid-cols-[1fr_auto_1fr] items-center gap-4 lg:flex">
        {/* Left: menu + search below lg */}
        <div className="flex items-center gap-1 lg:hidden">
          <MobileMenu />
          <IconLink to="/shop/all" label="Search products">
            <Search aria-hidden="true" />
          </IconLink>
        </div>

        <Logo className="justify-self-center lg:mr-10" />

        <DesktopNav />

        {/* Right: actions */}
        <div className="flex items-center gap-1 justify-self-end lg:ml-auto">
          {FEATURES.aiTryOn && <TryOnPill className="mr-2 hidden md:inline-flex" />}
          <IconLink to="/shop/all" label="Search products" className="hidden lg:inline-flex">
            <Search aria-hidden="true" />
          </IconLink>
          <div className="hidden md:block">
            <AccountMenu />
          </div>
          <IconLink to="/wishlist" label="Wishlist" className="hidden md:inline-flex">
            <Heart aria-hidden="true" />
          </IconLink>
          <CartDrawer />
        </div>
      </div>
    </header>
  )
}
