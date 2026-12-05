import { Heart, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/cart'
import { ProductCard } from '@/components/product'
import { SavedLookCard } from '@/components/tryon'
import { Button } from '@/components/ui'
import type { Look, Product } from '@/data'
import { getLookById, getProductById } from '@/lib'
import { useStore } from '@/store'
import { FEATURES } from '@/config/features'

/** /wishlist: saved products, then (with the AI Try-On on) saved try-on looks. Newest first. */
export function WishlistPage() {
  const wishlist = useStore((s) => s.wishlist)
  const savedLooks = useStore((s) => s.savedLooks)
  const products = wishlist
    .map(getProductById)
    .filter((p): p is Product => p !== undefined)
    .reverse()
  const ai = FEATURES.aiTryOn
  const looks = (ai ? savedLooks : [])
    .map(getLookById)
    .filter((l): l is Look => l !== undefined)
    .reverse()

  return (
    <div className="page-container pt-8 pb-24 md:pt-12">
      <title>Wishlist · Hue &amp; Co</title>
      {products.length === 0 && looks.length === 0 ? (
        <EmptyState
          as="h1"
          icon={Heart}
          title="Nothing saved yet"
          className="py-16 md:py-24"
          actions={
            <>
              <Button asChild>
                <Link to="/shop/new">Start shopping</Link>
              </Button>
              {ai && (
                <Button asChild variant="ai">
                  <Link to="/try-on">
                    <Sparkles aria-hidden="true" />
                    Try something on
                  </Link>
                </Button>
              )}
            </>
          }
        >
          {ai
            ? 'Tap the heart on any piece, or save a look from the AI Try-On, and it will wait for you here.'
            : 'Tap the heart on any piece and it will wait for you here.'}
        </EmptyState>
      ) : (
        <>
          <h1 className="text-h1">Wishlist</h1>
          <p className="mt-3 text-copy text-subtle">
            {count(products.length, 'piece', 'pieces')}
            {ai && ` · ${count(looks.length, 'look', 'looks')}`}
          </p>

          <section aria-labelledby="saved-products" className="mt-10 md:mt-14">
            <h2 id="saved-products" className="text-h3">
              Saved pieces
            </h2>
            {products.length === 0 ? (
              <p className="mt-4 text-copy text-body">
                No pieces yet.{' '}
                <Link to="/shop/all" className="font-medium text-ink underline underline-offset-4">
                  Browse the collection
                </Link>
              </p>
            ) : (
              <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
                {products.map((product) => (
                  <li key={product.id} className="flex flex-col gap-3">
                    <ProductCard product={product} />
                    {/* Adding needs a size, so this goes to the product page. */}
                    <Button asChild variant="outline" size="sm" className="w-full">
                      <Link to={`/product/${product.slug}`}>
                        Choose a size
                        <span className="sr-only">: {product.name}</span>
                      </Link>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {ai && (
            <section
              aria-labelledby="saved-looks"
              className="mt-16 border-t border-line pt-10 md:mt-20 md:pt-14"
            >
              <h2 id="saved-looks" className="flex items-center gap-2 text-h3">
                <Sparkles aria-hidden="true" className="size-5 text-ai" />
                Saved looks
              </h2>
              {looks.length === 0 ? (
                <div className="mt-6 flex flex-col items-start gap-4 rounded-panel-lg bg-ai-soft p-6 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-copy text-ink">
                    Save looks from the AI Try-On to compare them here.
                  </p>
                  <Button asChild variant="ai">
                    <Link to="/try-on">
                      <Sparkles aria-hidden="true" />
                      Open the Try-On
                    </Link>
                  </Button>
                </div>
              ) : (
                <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 lg:grid-cols-4">
                  {looks.map((look) => (
                    <li key={look.id}>
                      <SavedLookCard look={look} />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </div>
  )
}

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
