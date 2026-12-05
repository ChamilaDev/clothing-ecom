import { CircleCheck } from 'lucide-react'
import { useStore } from '@/store'

type AddedNoticeProps = {
  /** e.g. "Size M · Navy". Nothing renders while empty. */
  message: string | null
}

/**
 * Inline confirmation under the buttons. The live region is always in the DOM so screen readers
 * announce each new message.
 */
export function AddedNotice({ message }: AddedNoticeProps) {
  const openBag = useStore((s) => s.setCartOpen)
  return (
    <div role="status" className="empty:hidden">
      {message && (
        <p
          key={message}
          className="flex animate-in flex-wrap items-center gap-x-3 gap-y-1 rounded-input bg-surface px-4 py-3 text-small text-ink duration-base ease-enter fade-in-0 slide-in-from-bottom-1 motion-reduce:animate-none"
        >
          <span className="flex items-center gap-2">
            <CircleCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
            Added to your bag: {message}
          </span>
          <button
            type="button"
            onClick={() => openBag(true)}
            className="ml-auto inline-flex min-h-11 items-center font-medium underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            View bag
          </button>
        </p>
      )}
    </div>
  )
}
