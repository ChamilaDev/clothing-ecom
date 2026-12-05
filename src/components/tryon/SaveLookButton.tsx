import { Heart } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useIsLookSaved, useStore } from '@/store'

type SaveLookButtonProps = {
  lookId: string
  /** `dark` on ink panels (inside a `dark-surface`, which lightens the focus ring). */
  tone?: 'light' | 'dark'
  /** Short labels ("Save" / "Saved") for narrow cards where the context is already clear. */
  compact?: boolean
  /** Which look, for screen readers when several buttons share a page, e.g. "Kai in the Pima Crew Tee". */
  lookName?: string
  className?: string
}

/** Heart pill that saves a try-on look to the wishlist. `aria-pressed` carries the state. */
export function SaveLookButton({
  lookId,
  tone = 'light',
  compact = false,
  lookName,
  className,
}: SaveLookButtonProps) {
  const saved = useIsLookSaved(lookId)
  const toggle = useStore((s) => s.toggleSavedLook)
  const dark = tone === 'dark'

  return (
    <button
      type="button"
      aria-pressed={saved}
      onClick={() => toggle(lookId)}
      className={cn(
        'inline-flex min-h-11 pressable items-center gap-2 rounded-full border px-4 text-small font-medium',
        dark
          ? 'border-white/25 text-canvas hover:border-canvas'
          : 'border-line bg-surface text-ink hover:border-ink',
        className,
      )}
    >
      <Heart aria-hidden="true" className={cn('size-4', saved && 'fill-current')} />
      {saved ? (compact ? 'Saved' : 'Saved to wishlist') : compact ? 'Save' : 'Save look'}
      {lookName && <span className="sr-only"> look: {lookName}</span>}
    </button>
  )
}
