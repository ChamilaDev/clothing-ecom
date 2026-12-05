import { Link } from 'react-router'
import { cn } from '@/lib/utils'

type LogoProps = {
  className?: string
  onClick?: () => void
}

/** HUE & CO wordmark: Inter Tight, uppercase, wide letter-spacing. */
export function Logo({ className, onClick }: LogoProps) {
  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="Hue & Co, home"
      className={cn(
        'inline-flex min-h-11 items-center font-heading text-[1.25rem] leading-none font-semibold tracking-logo text-ink md:text-[1.375rem]',
        className,
      )}
    >
      {/* Negative margin cancels the trailing letter-spacing so the word stays optically centred. */}
      <span className="-mr-[0.24em] whitespace-nowrap">HUE &amp; CO</span>
    </Link>
  )
}
