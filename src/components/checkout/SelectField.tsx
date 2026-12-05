import { ChevronDown, CircleExclamationPoint } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type SelectFieldProps = Omit<ComponentProps<'select'>, 'id'> & {
  id: string
  label: string
  options: readonly string[]
  placeholder: string
  error?: string
}

/** Native select styled like TextField: label above, error below, linked for screen readers. */
export function SelectField({
  id,
  label,
  options,
  placeholder,
  error,
  className,
  ...props
}: SelectFieldProps) {
  const errorId = `${id}-error`
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="text-small font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            'h-12 w-full cursor-pointer appearance-none rounded-input border border-line bg-surface pr-10 pl-4 text-copy text-ink outline-none',
            'focus-visible:border-ink focus-visible:ring-2 focus-visible:ring-ink/15',
            'aria-invalid:border-sale aria-invalid:focus-visible:ring-sale/20',
            !props.value && 'text-subtle',
          )}
          {...props}
        >
          <option value="" disabled>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option} className="text-ink">
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-ink"
        />
      </div>
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-small text-sale">
          <CircleExclamationPoint aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}
