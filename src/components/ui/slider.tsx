import type { ComponentProps } from 'react'
import { Slider as SliderPrimitive } from 'radix-ui'
import { cn } from '@/lib/utils'

type SliderProps = ComponentProps<typeof SliderPrimitive.Root> & {
  /** Accessible name for each thumb, e.g. ["Minimum price", "Maximum price"]. */
  thumbLabels: string[]
}

/** Range slider with one thumb per value. Keyboard: arrows, Page Up/Down, Home/End. */
function Slider({ className, thumbLabels, value, defaultValue, ...props }: SliderProps) {
  const count = (value ?? defaultValue ?? [0]).length
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value}
      defaultValue={defaultValue}
      className={cn(
        'relative flex h-11 w-full touch-none items-center select-none data-disabled:opacity-40',
        className,
      )}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1 grow overflow-hidden rounded-full bg-line">
        <SliderPrimitive.Range className="absolute h-full bg-ink" />
      </SliderPrimitive.Track>
      {Array.from({ length: count }, (_, i) => (
        <SliderPrimitive.Thumb
          key={i}
          aria-label={thumbLabels[i]}
          className="block size-6 rounded-full border-2 border-ink bg-surface shadow-[0_1px_4px_rgb(20_19_18/0.2)]"
        />
      ))}
    </SliderPrimitive.Root>
  )
}

export { Slider }
