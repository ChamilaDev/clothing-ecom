import { useId, type ComponentProps, type ReactNode } from 'react'
import { CircleExclamationPoint } from 'lucide-react'
import { cn } from '@/lib/utils'

const inputClass = [
  'h-12 w-full min-w-0 rounded-input border border-line bg-surface px-4 text-copy text-ink',
  'placeholder:text-subtle',
  'outline-none',
  'focus-visible:border-ink focus-visible:ring-2 focus-visible:ring-ink/15',
  'disabled:cursor-not-allowed disabled:bg-sunken disabled:opacity-60',
  'aria-invalid:border-sale aria-invalid:focus-visible:ring-sale/20',
]

function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input data-slot="input" className={cn(inputClass, className)} {...props} />
}

type TextFieldProps = Omit<ComponentProps<'input'>, 'id'> & {
  label: string
  /** Visually hide the label. It stays available to screen readers. */
  hideLabel?: boolean
  hint?: string
  error?: string
  /** Element shown beside the input, e.g. a submit button. */
  action?: ReactNode
  id?: string
}

/** Label + input + hint or error message, wired up with aria attributes. */
function TextField({
  label,
  hideLabel = false,
  hint,
  error,
  action,
  id,
  className,
  ...inputProps
}: TextFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = error ? errorId : hint ? hintId : undefined

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label
        htmlFor={inputId}
        className={cn('text-small font-medium text-ink', hideLabel && 'sr-only')}
      >
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...inputProps}
        />
        {action}
      </div>
      {hint && !error && (
        <p id={hintId} className="text-small text-subtle">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="flex items-center gap-1.5 text-small text-sale">
          <CircleExclamationPoint aria-hidden="true" className="size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}

export { Input, TextField }
export type { TextFieldProps }
