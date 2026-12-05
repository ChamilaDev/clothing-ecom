import { ArrowRight, Heart, Search, ShoppingBag, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { Button, IconButton, IconLink } from '@/components/ui'
import { Specimen, StyleguideSection } from './StyleguideSection'

const variants = ['primary', 'ai', 'outline', 'ghost'] as const
const sizes = ['sm', 'md', 'lg'] as const

const variantLabel: Record<(typeof variants)[number], string> = {
  primary: 'Add to bag',
  ai: 'Try it on',
  outline: 'Size guide',
  ghost: 'Clear filters',
}

export function ButtonShowcase() {
  return (
    <>
      <StyleguideSection
        id="buttons"
        title="Buttons"
        description="Pills. One primary (or AI) action per section; everything else is outline, ghost or link. Sizes are 44, 48 and 56px tall."
      >
        <div className="flex flex-col gap-10">
          {variants.map((variant) => (
            <Specimen key={variant} label={variant}>
              <div className="flex flex-wrap items-center gap-3">
                {sizes.map((size) => (
                  <Button key={size} variant={variant} size={size}>
                    {variant === 'ai' && <Sparkles aria-hidden="true" />}
                    {variantLabel[variant]} · {size}
                  </Button>
                ))}
                <Button variant={variant} disabled>
                  Disabled
                </Button>
              </div>
            </Specimen>
          ))}

          <Specimen label="With icons, as links, and link style">
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild>
                <Link to="/shop/new">
                  Shop new in <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="ai" size="lg">
                <Link to="/try-on">
                  <Sparkles aria-hidden="true" />
                  Open Try-On Studio
                </Link>
              </Button>
              <Button variant="link">View size guide</Button>
            </div>
          </Specimen>

          <Specimen label="On dark (promo strip, image overlays)">
            <div className="flex flex-wrap items-center gap-3 rounded-panel bg-ink p-6 dark-surface">
              <Button className="bg-canvas text-ink hover:bg-white">Shop the look</Button>
              <Button variant="ai">
                <Sparkles aria-hidden="true" />
                Try it on
              </Button>
            </div>
          </Specimen>
        </div>
      </StyleguideSection>

      <StyleguideSection
        id="icon-buttons"
        title="Icon buttons"
        description="44px round targets, always with an aria-label. The count badge hides at 0 and is included in the accessible name (“Cart, 2 items”)."
      >
        <div className="flex flex-wrap gap-10">
          <Specimen label="ghost (default)">
            <div className="flex gap-2">
              <IconButton label="Search products">
                <Search aria-hidden="true" />
              </IconButton>
              <IconButton label="Add to wishlist">
                <Heart aria-hidden="true" />
              </IconButton>
              <IconLink to="/cart" label="Cart" count={2}>
                <ShoppingBag aria-hidden="true" />
              </IconLink>
            </div>
          </Specimen>
          <Specimen label="outline">
            <div className="flex gap-2">
              <IconButton variant="outline" label="Add to wishlist">
                <Heart aria-hidden="true" />
              </IconButton>
              <IconButton variant="outline" label="Cart" count={120}>
                <ShoppingBag aria-hidden="true" />
              </IconButton>
            </div>
          </Specimen>
          <Specimen label="solid">
            <div className="flex gap-2">
              <IconButton variant="solid" label="Next image">
                <ArrowRight aria-hidden="true" />
              </IconButton>
              <IconButton variant="solid" label="Next image" disabled>
                <ArrowRight aria-hidden="true" />
              </IconButton>
            </div>
          </Specimen>
        </div>
      </StyleguideSection>
    </>
  )
}
