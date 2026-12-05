import { useId, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/utils'

type StudioPanelProps = {
  /** Step number shown before the title (1 Photo, 2 Garment, 3 Result). */
  number?: number
  title: string
  /** Right side of the heading row. */
  aside?: ReactNode
  /** The heading: the mobile flow focuses it when its step opens. */
  headingRef?: Ref<HTMLHeadingElement>
  children: ReactNode
  className?: string
  bodyClassName?: string
}

/** A titled white panel of the studio. Its body scrolls on its own on desktop when it overflows. */
export function StudioPanel({
  number,
  title,
  aside,
  headingRef,
  children,
  className,
  bodyClassName,
}: StudioPanelProps) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className={cn('flex min-h-0 flex-col rounded-panel bg-surface', className)}
    >
      <div className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-line px-5">
        <h2
          id={id}
          ref={headingRef}
          tabIndex={-1}
          className="flex items-center gap-2.5 text-h4 outline-offset-4"
        >
          {number !== undefined && (
            <span
              aria-hidden="true"
              className="flex size-6 items-center justify-center rounded-full bg-ink text-[12px] font-semibold text-canvas tabular-nums"
            >
              {number}
            </span>
          )}
          {number !== undefined && <span className="sr-only">Step {number}: </span>}
          {title}
        </h2>
        {aside}
      </div>
      <div className={cn('min-h-0 flex-1 p-5 lg:overflow-y-auto', bodyClassName)}>{children}</div>
    </section>
  )
}
