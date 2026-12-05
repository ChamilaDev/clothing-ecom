import { Check } from 'lucide-react'
import { useId } from 'react'

export const CONSENT_TEXT =
  'I understand my photo is sent to a free public AI demo on Hugging Face.'

type ConsentCheckboxProps = {
  checked: boolean
  onChange: (checked: boolean) => void
}

/** Required before a photo can be added. A native checkbox with a custom box. */
export function ConsentCheckbox({ checked, onChange }: ConsentCheckboxProps) {
  const id = useId()
  return (
    <div className="flex items-start gap-3">
      <span className="relative mt-0.5 flex size-6 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer absolute -inset-2.5 z-10 size-11 cursor-pointer opacity-0"
        />
        <span
          aria-hidden="true"
          className="flex size-6 items-center justify-center rounded-[6px] border border-ink bg-surface text-canvas peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink"
        >
          {checked && <Check className="size-4" strokeWidth={3} />}
        </span>
      </span>
      <label htmlFor={id} className="cursor-pointer text-small text-body">
        {CONSENT_TEXT}
      </label>
    </div>
  )
}
