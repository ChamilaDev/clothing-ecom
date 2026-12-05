import { Button } from '@/components/ui'

type LoadMoreProps = {
  shown: number
  total: number
  onLoadMore: () => void
}

/** "Showing 12 of 23", a thin progress line and a Load more button (hidden once all are shown). */
export function LoadMore({ shown, total, onLoadMore }: LoadMoreProps) {
  if (total === 0) return null
  const done = shown >= total

  return (
    <div className="mx-auto mt-14 flex max-w-xs flex-col items-center gap-4 text-center">
      <p className="text-small text-subtle tabular-nums">
        Showing {Math.min(shown, total)} of {total}
      </p>
      <div aria-hidden="true" className="h-0.5 w-full overflow-hidden rounded-full bg-line">
        <div
          className="h-full origin-left bg-ink"
          style={{ transform: `scaleX(${Math.min(shown / total, 1)})` }}
        />
      </div>
      {!done && (
        <Button variant="outline" onClick={onLoadMore} className="mt-2 w-full">
          Load more
        </Button>
      )}
    </div>
  )
}
