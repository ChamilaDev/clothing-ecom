import { Star } from 'lucide-react'
import type { Review } from '@/data'
import { FIT_FEEDBACK_LABELS, formatDate } from '@/lib'

/** One review: rating, title, text and a quiet meta line (name, date, size, fit). */
export function ReviewItem({ review }: { review: Review }) {
  const meta = [
    review.sizeBought && `Bought ${review.sizeBought}`,
    review.fit && FIT_FEEDBACK_LABELS[review.fit],
  ].filter(Boolean)

  return (
    <article className="border-t border-line py-8">
      <p className="flex items-center gap-1.5 text-small text-ink">
        <Star aria-hidden="true" className="size-4 fill-current" />
        <span className="font-medium tabular-nums">{review.rating}</span>
        <span className="text-subtle">/ 5</span>
        <span className="sr-only">stars</span>
      </p>
      <h3 className="mt-3 text-h4">{review.title}</h3>
      <p className="mt-2 max-w-prose text-copy">{review.text}</p>
      <p className="mt-4 flex flex-wrap gap-x-2 text-small text-subtle">
        <span className="font-medium text-ink">{review.name}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={review.date}>{formatDate(review.date)}</time>
        {meta.map((item) => (
          <span key={item} className="contents">
            <span aria-hidden="true">·</span>
            <span>{item}</span>
          </span>
        ))}
      </p>
    </article>
  )
}
