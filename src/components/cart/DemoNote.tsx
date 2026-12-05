import { Info } from 'lucide-react'
import { cn } from '@/lib/utils'

/** The reminder that nothing is charged (docs/PLAN.md: "Fake checkout confusion"). */
export function DemoNote({ className }: { className?: string }) {
  return (
    <p className={cn('flex items-start gap-2 text-small text-subtle', className)}>
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      Demo store: no real payment is taken.
    </p>
  )
}
