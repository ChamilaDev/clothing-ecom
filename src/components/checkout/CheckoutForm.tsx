import { CreditCard, LoaderCircle, Lock } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { DemoNote } from '@/components/cart'
import { Button, TextField } from '@/components/ui'
import {
  CHECKOUT_FIELDS,
  COUNTRIES,
  EMPTY_CHECKOUT,
  FIELD_LABELS,
  formatCardNumber,
  formatExpiry,
  formatPrice,
  validateCheckout,
  validateField,
  type CheckoutField,
  type CheckoutValues,
} from '@/lib'
import { ErrorSummary } from './ErrorSummary'
import { FormSection } from './FormSection'
import { SelectField } from './SelectField'

/** Fake processing time, long enough to read "Placing order…". */
const PLACING_MS = 1000

const fieldId = (field: CheckoutField) => `checkout-${field}`

type CheckoutFormProps = {
  total: number
  /** Called with the valid form once the fake payment "goes through". */
  onPlaced: (values: CheckoutValues) => void
}

/**
 * Contact, delivery and payment on one page. Fields are checked when you leave them and then
 * re-checked as you type; a failed submit shows every problem in a summary at the top and
 * moves focus there. Card details stay in this component's state only.
 */
export function CheckoutForm({ total, onPlaced }: CheckoutFormProps) {
  const [values, setValues] = useState<CheckoutValues>(EMPTY_CHECKOUT)
  const [touched, setTouched] = useState<ReadonlySet<CheckoutField>>(new Set())
  const [submitted, setSubmitted] = useState(false)
  const [failedAttempts, setFailedAttempts] = useState(0)
  const [placing, setPlacing] = useState(false)
  const summaryRef = useRef<HTMLHeadingElement>(null)
  const timer = useRef<number>(undefined)

  // Leaving the page while "placing" must not place the order.
  useEffect(() => () => window.clearTimeout(timer.current), [])

  useEffect(() => {
    if (failedAttempts > 0) summaryRef.current?.focus()
  }, [failedAttempts])

  const errorFor = (field: CheckoutField) =>
    submitted || touched.has(field) ? validateField(field, values[field]) : undefined

  const visibleErrors = CHECKOUT_FIELDS.flatMap((field) => {
    const message = errorFor(field)
    return message ? [{ id: fieldId(field), label: FIELD_LABELS[field], message }] : []
  })

  const set = (field: CheckoutField, value: string) => setValues((v) => ({ ...v, [field]: value }))
  const touch = (field: CheckoutField) =>
    setTouched((t) => (t.has(field) ? t : new Set(t).add(field)))

  /** Shared props for a text field. */
  const text = (field: CheckoutField) => ({
    id: fieldId(field),
    name: field,
    label: FIELD_LABELS[field],
    value: values[field],
    error: errorFor(field),
    onChange: (e: ChangeEvent<HTMLInputElement>) => set(field, e.target.value),
    onBlur: () => touch(field),
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (placing) return
    setSubmitted(true)
    if (Object.keys(validateCheckout(values)).length > 0) {
      setFailedAttempts((n) => n + 1)
      return
    }
    setPlacing(true)
    timer.current = window.setTimeout(() => onPlaced(values), PLACING_MS)
  }

  return (
    <form onSubmit={submit} noValidate aria-label="Checkout" className="flex flex-col gap-10">
      {failedAttempts > 0 && <ErrorSummary ref={summaryRef} errors={visibleErrors} />}

      <FormSection step={1} title="Contact">
        <TextField
          {...text('email')}
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="name@example.com"
          hint="For the order confirmation. This demo never sends email."
          className="sm:col-span-2"
        />
      </FormSection>

      <FormSection step={2} title="Delivery">
        <TextField {...text('firstName')} autoComplete="given-name" />
        <TextField {...text('lastName')} autoComplete="family-name" />
        <TextField
          {...text('address')}
          autoComplete="street-address"
          placeholder="12 Canal Street, Flat 3"
          className="sm:col-span-2"
        />
        <TextField {...text('city')} autoComplete="address-level2" />
        <TextField {...text('postcode')} autoComplete="postal-code" autoCapitalize="characters" />
        <SelectField
          id={fieldId('country')}
          name="country"
          label={FIELD_LABELS.country}
          placeholder="Choose a country"
          options={COUNTRIES}
          value={values.country}
          error={errorFor('country')}
          autoComplete="country-name"
          onChange={(e) => {
            set('country', e.target.value)
            touch('country')
          }}
          onBlur={() => touch('country')}
          className="sm:col-span-2"
        />
      </FormSection>

      <FormSection
        step={3}
        title="Payment"
        description="Demo: any 13 to 19 digits work, e.g. 4242 4242 4242 4242. Nothing is charged or stored."
      >
        {/* Autofill off: a demo should never be handed a real card. */}
        <TextField {...text('cardName')} autoComplete="off" className="sm:col-span-2" />
        <div className="relative sm:col-span-2">
          <TextField
            {...text('cardNumber')}
            onChange={(e) => set('cardNumber', formatCardNumber(e.target.value))}
            autoComplete="off"
            inputMode="numeric"
            placeholder="1234 5678 9012 3456"
            className="[&_input]:pr-12"
          />
          <CreditCard
            aria-hidden="true"
            className="pointer-events-none absolute top-[2.625rem] right-4 size-5 text-subtle"
          />
        </div>
        <TextField
          {...text('expiry')}
          onChange={(e) => set('expiry', formatExpiry(e.target.value))}
          autoComplete="off"
          inputMode="numeric"
          placeholder="MM/YY"
        />
        <TextField
          {...text('cvc')}
          onChange={(e) => set('cvc', e.target.value.replace(/\D/g, '').slice(0, 4))}
          autoComplete="off"
          inputMode="numeric"
          placeholder="123"
          hint="3 or 4 digits on the back"
        />
      </FormSection>

      <div className="flex flex-col gap-4 border-t border-line pt-8">
        <Button type="submit" size="lg" disabled={placing} className="w-full">
          {placing ? (
            <>
              <LoaderCircle
                aria-hidden="true"
                className="animate-spin motion-reduce:animate-none"
              />
              Placing order…
            </>
          ) : (
            <>
              <Lock aria-hidden="true" />
              Place order · {formatPrice(total)}
            </>
          )}
        </Button>
        <p aria-live="polite" className="sr-only">
          {placing ? 'Placing your order' : ''}
        </p>
        <DemoNote className="justify-center" />
      </div>
    </form>
  )
}
