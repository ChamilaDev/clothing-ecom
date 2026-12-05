import { SearchX } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui'

type EmptyResultsProps = {
  /** e.g. "Clothing", used in the message. */
  categoryLabel: string
  /** Total in the category without filters, so the message can promise something. */
  totalInCategory: number
  onClearAll: () => void
}

/** Shown when the filters match nothing. One main action: clear the filters. */
export function EmptyResults({ categoryLabel, totalInCategory, onClearAll }: EmptyResultsProps) {
  return (
    <div className="flex flex-col items-start gap-5 rounded-panel-lg bg-sunken px-6 py-12 md:px-10 md:py-16">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface text-ink">
        <SearchX aria-hidden="true" className="size-5" />
      </span>
      <div className="max-w-md">
        <h2 className="text-h3">Nothing matches those filters</h2>
        <p className="mt-2 text-copy">
          Try removing a filter above, or clear them all to see every piece in {categoryLabel} (
          {totalInCategory} in total).
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button onClick={onClearAll}>Clear all filters</Button>
        <Button asChild variant="outline">
          <Link to="/shop/all">Browse all products</Link>
        </Button>
      </div>
    </div>
  )
}
