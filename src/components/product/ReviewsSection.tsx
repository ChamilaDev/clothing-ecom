import { MessageSquare } from 'lucide-react'
import { memo, useState } from 'react'
import { Reveal } from '@/components/motion'
import { Button } from '@/components/ui'
import type { Product } from '@/data'
import { getReviewsFor, type ReviewStats } from '@/lib'
import { ReviewItem } from './ReviewItem'
import { ReviewSummary } from './ReviewSummary'

/** Reviews shown before "Show all". */
const INITIAL = 4

type ReviewsSectionProps = {
  product: Product
  stats: ReviewStats
}

/** Summary on the left (sticky on desktop), newest reviews on the right. */
export const ReviewsSection = memo(function ReviewsSection({
  product,
  stats,
}: ReviewsSectionProps) {
  const reviews = getReviewsFor(product.id)
  const [showAll, setShowAll] = useState(false)
  const visible = showAll ? reviews : reviews.slice(0, INITIAL)

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="page-container scroll-mt-[calc(var(--header-h)+1rem)] section-t"
    >
      <Reveal className="grid gap-10 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-4">
          <p className="text-label text-subtle">What people say</p>
          <h2 id="reviews-title" className="mt-3 text-h1">
            Reviews
          </h2>
          {stats.count > 0 && (
            <div className="mt-10 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <ReviewSummary stats={stats} />
            </div>
          )}
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          {reviews.length === 0 ? (
            <div className="flex flex-col items-start gap-4 rounded-panel-lg bg-sunken px-6 py-10 md:px-10">
              <span className="flex size-12 items-center justify-center rounded-full bg-surface text-ink">
                <MessageSquare aria-hidden="true" className="size-5" />
              </span>
              <h3 className="text-h3">No reviews yet</h3>
              <p className="max-w-md text-copy">
                The {product.name} is waiting for its first review. Bought one? You can review it
                once your order arrives.
              </p>
            </div>
          ) : (
            <>
              <div className="border-b border-line">
                {visible.map((review) => (
                  <ReviewItem key={review.id} review={review} />
                ))}
              </div>
              {reviews.length > INITIAL && (
                <Button
                  variant="outline"
                  onClick={() => setShowAll((v) => !v)}
                  aria-expanded={showAll}
                  className="mt-8"
                >
                  {showAll ? 'Show fewer reviews' : `Show all ${reviews.length} reviews`}
                </Button>
              )}
            </>
          )}
        </div>
      </Reveal>
    </section>
  )
})
