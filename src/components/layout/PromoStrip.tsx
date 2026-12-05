import { Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { promoMessages, type PromoMessage } from '@/data'
import { cn } from '@/lib/utils'

type PromoItemProps = {
  message: PromoMessage
  /** Copies used only to fill the marquee are hidden from assistive tech and the tab order. */
  hidden?: boolean
}

function PromoItem({ message, hidden = false }: PromoItemProps) {
  const content = (
    <>
      {message.ai && <Sparkles aria-hidden="true" className="size-3.5" />}
      {message.text}
    </>
  )
  const className = 'inline-flex items-center gap-1.5 whitespace-nowrap'

  if (message.to) {
    return (
      <Link
        to={message.to}
        tabIndex={hidden ? -1 : undefined}
        className={cn(
          className,
          'underline decoration-canvas/40 underline-offset-4 hover:decoration-canvas',
        )}
      >
        {content}
      </Link>
    )
  }
  return <span className={className}>{content}</span>
}

function Separator() {
  return (
    <span aria-hidden="true" className="text-canvas/40">
      /
    </span>
  )
}

/** Slim dark strip above the header. Static on tablet and up, an endless marquee on phones. */
export function PromoStrip() {
  return (
    <aside aria-label="Store offers" className="bg-ink text-label text-canvas dark-surface">
      {/* Tablet and up: the three messages, spread out */}
      <div className="page-container hidden h-9 items-center justify-center gap-10 md:flex">
        {promoMessages.map((message, i) => (
          <div key={message.text} className="flex items-center gap-10">
            {i > 0 && <Separator />}
            <PromoItem message={message} />
          </div>
        ))}
      </div>

      {/* Phones: endless CSS marquee. Two identical halves; the track slides by -50%. Pauses on hover/focus. */}
      <div className="flex h-9 items-center overflow-hidden motion-reduce:hidden md:hidden">
        <div className="flex w-max animate-marquee focus-within:[animation-play-state:paused] hover:[animation-play-state:paused]">
          {[false, true].map((isCopy) => (
            <ul
              key={String(isCopy)}
              aria-hidden={isCopy || undefined}
              className="flex shrink-0 items-center"
            >
              {promoMessages.map((message) => (
                <li key={message.text} className="flex items-center gap-8 pr-8">
                  <PromoItem message={message} hidden={isCopy} />
                  <Separator />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>

      {/* Phones with reduced motion: no marquee, just the last message */}
      <div className="hidden h-9 items-center justify-center motion-reduce:flex md:motion-reduce:hidden">
        <PromoItem message={promoMessages[promoMessages.length - 1] ?? { text: '' }} />
      </div>
    </aside>
  )
}
