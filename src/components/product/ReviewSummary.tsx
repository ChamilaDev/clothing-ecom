import { Star } from 'lucide-react'
import { FIT_FEEDBACK_LABELS, type ReviewStats } from '@/lib'

/** Big average, a hairline bar per star rating, and what reviewers say about the fit. */
export function ReviewSummary({ stats }: { stats: ReviewStats }) {
  return (
    <div>
      <p className="flex items-end gap-3">
        <span className="text-display leading-none text-ink tabular-nums">
          {stats.average.toFixed(1)}
        </span>
        <span className="mb-1.5 flex flex-col text-small text-body">
          <span className="flex items-center gap-1 text-ink">
            <Star aria-hidden="true" className="size-4 fill-current" />
            out of 5
          </span>
          {stats.count} {stats.count === 1 ? 'review' : 'reviews'}
        </span>
      </p>

      <ul className="mt-8 flex flex-col gap-2" aria-label="Ratings breakdown">
        {stats.distribution.map(({ rating, count }) => (
          <li key={rating} className="flex items-center gap-3 text-small tabular-nums">
            <span className="w-3 text-ink" aria-hidden="true">
              {rating}
            </span>
            <span aria-hidden="true" className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              <span
                className="block h-full origin-left bg-ink"
                style={{ transform: `scaleX(${stats.count ? count / stats.count : 0})` }}
              />
            </span>
            <span className="w-5 text-right text-subtle" aria-hidden="true">
              {count}
            </span>
            <span className="sr-only">
              {rating} {rating === 1 ? 'star' : 'stars'}: {count}{' '}
              {count === 1 ? 'review' : 'reviews'}
            </span>
          </li>
        ))}
      </ul>

      {stats.fit && (
        <p className="mt-8 border-t border-line pt-5 text-small text-body">
          <span className="block text-label text-subtle">Fit</span>
          <span className="mt-2 block text-copy font-medium text-ink">
            {FIT_FEEDBACK_LABELS[stats.fit.verdict]}
          </span>
          {stats.fit.count} of {stats.fit.of} reviewers who mentioned fit
        </p>
      )}
    </div>
  )
}
