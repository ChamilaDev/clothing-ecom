import { Link } from 'react-router'
import { ProductImage } from '@/components/product'
import { formatPrice, isOnSale, type CartLine } from '@/lib'
import { cn } from '@/lib/utils'
import { useStore, type CartItem } from '@/store'
import { QuantityStepper } from './QuantityStepper'

type CartLineItemProps = {
  line: CartLine<CartItem>
  /** `drawer`: compact, no "Move to wishlist". `page`: bigger image and both actions. */
  variant?: 'drawer' | 'page'
  /** Called when a link leaves the page (the drawer closes itself). */
  onNavigate?: () => void
}

/** Image, name, colour and size, line price, quantity stepper and the line's actions. */
export function CartLineItem({ line, variant = 'page', onNavigate }: CartLineItemProps) {
  const { item, product, colour, unitPrice, lineTotal } = line
  const setQuantity = useStore((s) => s.setQuantity)
  const removeFromBag = useStore((s) => s.removeFromBag)
  const moveToWishlist = useStore((s) => s.moveToWishlist)
  const page = variant === 'page'
  const href = `/product/${product.slug}${colour.slug === product.colours[0]?.slug ? '' : `?colour=${colour.slug}`}`
  const sale = isOnSale(product)
  const action =
    'inline-flex min-h-11 items-center text-small text-body underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink'

  return (
    <article className={cn('flex gap-4', page ? 'py-6 sm:gap-6' : 'py-5')}>
      <Link
        to={href}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
        className={cn('shrink-0', page ? 'w-24 sm:w-32' : 'w-20')}
      >
        <ProductImage product={product} colour={colour} showCaption={false} decorative />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className={cn('font-sans font-medium text-ink', page ? 'text-copy' : 'text-small')}>
              <Link to={href} onClick={onNavigate} className="underline-offset-4 hover:underline">
                {product.name}
              </Link>
            </h3>
            <p className="mt-1 text-small text-subtle">
              {colour.name} · Size {item.size}
            </p>
          </div>
          <p className="shrink-0 text-right text-small tabular-nums">
            <span className={cn('block font-medium', sale ? 'text-sale' : 'text-ink')}>
              {sale && <span className="sr-only">Sale price </span>}
              {formatPrice(lineTotal)}
            </span>
            {sale && (
              <span className="block text-subtle line-through">
                <span className="sr-only">was </span>
                {formatPrice(product.price * item.quantity)}
              </span>
            )}
            {item.quantity > 1 && (
              <span className="block text-[13px] text-subtle">{formatPrice(unitPrice)} each</span>
            )}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3">
          <QuantityStepper
            value={item.quantity}
            onChange={(q) => setQuantity(item.key, q)}
            itemName={product.name}
          />
          <div className="flex gap-4">
            {page && (
              <button type="button" onClick={() => moveToWishlist(item.key)} className={action}>
                Move to wishlist
                <span className="sr-only">: {product.name}</span>
              </button>
            )}
            <button type="button" onClick={() => removeFromBag(item.key)} className={action}>
              Remove
              <span className="sr-only">: {product.name}</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  )
}
