import { Star } from 'lucide-react'
import type { RatingSummary } from '@/lib'

/**
 * One star, the average and the count, linking down to the reviews. A single star instead of a
 * row of five keeps it quiet (docs/DESIGN.md §1).
 */
export function RatingLink({ summary }: { summary: RatingSummary }) {
  if (summary.count === 0) {
    return <p className="text-small text-subtle">No reviews yet</p>
  }
  return (
    <a
      href="#reviews"
      className="inline-flex min-h-11 items-center gap-1.5 text-small text-ink underline-offset-4 hover:underline"
    >
      <Star aria-hidden="true" className="size-4 fill-current" />
      <span className="font-medium tabular-nums">{summary.average.toFixed(1)}</span>
      <span className="sr-only"> out of 5,</span>
      <span aria-hidden="true" className="text-subtle">
        ·
      </span>
      <span className="text-body">
        {summary.count} {summary.count === 1 ? 'review' : 'reviews'}
      </span>
    </a>
  )
}
