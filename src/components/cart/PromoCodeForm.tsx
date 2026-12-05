import { Tag, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Button, TextField } from '@/components/ui'
import { PROMOS } from '@/lib'
import { useStore } from '@/store'

/**
 * Promo code field. A refused code shows the reason under the field; an applied one turns into
 * a chip with a remove button.
 */
export function PromoCodeForm() {
  const promo = useStore((s) => s.promo)
  const applyPromo = useStore((s) => s.applyPromo)
  const removePromo = useStore((s) => s.removePromo)
  const [value, setValue] = useState('')
  const [error, setError] = useState<string>()

  if (promo) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-input border border-line bg-surface py-1 pr-1 pl-4">
        <p className="flex min-w-0 items-center gap-2 text-small text-ink">
          <Tag aria-hidden="true" className="size-4 shrink-0" />
          <span className="truncate">
            <span className="font-medium">{promo}</span>
            <span className="text-subtle"> · {PROMOS[promo]?.label}</span>
          </span>
        </p>
        <button
          type="button"
          onClick={removePromo}
          aria-label={`Remove promo code ${promo}`}
          className="flex size-11 shrink-0 items-center justify-center rounded-full text-ink hover:bg-sunken"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
    )
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const result = applyPromo(value)
    if (result.ok) {
      setValue('')
      setError(undefined)
    } else {
      setError(result.error)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <TextField
        label="Promo code"
        placeholder="HUE10"
        value={value}
        onChange={(e) => {
          setValue(e.target.value)
          if (error) setError(undefined)
        }}
        error={error}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        action={
          <Button type="submit" variant="outline" className="shrink-0">
            Apply
          </Button>
        }
      />
    </form>
  )
}
