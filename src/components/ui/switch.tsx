import type { ComponentProps } from 'react'
import { Switch as SwitchPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

type SwitchProps = ComponentProps<typeof SwitchPrimitive.Root> & {
  /** `ai` uses the AI accent when on (only for AI features); default is ink. */
  tone?: 'ink' | 'ai'
}

/** On/off switch (`role="switch"`). Pair it with a `<label htmlFor>`. */
function Switch({ className, tone = 'ink', ...props }: SwitchProps) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-transparent bg-line',
        'disabled:cursor-not-allowed disabled:opacity-40',
        tone === 'ai' ? 'data-[state=checked]:bg-ai' : 'data-[state=checked]:bg-ink',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="pointer-events-none block size-5 rounded-full bg-surface shadow-[0_1px_3px_rgb(20_19_18/0.3)] transition-transform duration-fast data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0 motion-reduce:transition-none" />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
