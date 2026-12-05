import { useId } from 'react'
import { Sparkles } from 'lucide-react'
import { Switch } from '@/components/ui'
import { cn } from '@/lib/utils'

type TryOnToggleProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  className?: string
}

/** "Try-On ready only" switch. AI-blue when on, since it filters by an AI feature. */
export function TryOnToggle({ checked, onChange, className }: TryOnToggleProps) {
  const id = useId()
  return (
    <div className={cn('flex min-h-11 items-center gap-3', className)}>
      <Switch id={id} tone="ai" checked={checked} onCheckedChange={onChange} />
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-1.5 text-small font-medium whitespace-nowrap text-ink"
      >
        <Sparkles aria-hidden="true" className="size-4 text-ai" />
        Try-On ready only
      </label>
    </div>
  )
}
