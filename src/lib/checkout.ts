/*
 * Checkout form: field list, validation and input formatting. Pure functions, no React.
 * The card is only checked for shape (any well-formed number works; no checksum); nothing
 * about it is stored or sent anywhere.
 */

export const CHECKOUT_FIELDS = [
  'email',
  'firstName',
  'lastName',
  'address',
  'city',
  'postcode',
  'country',
  'cardName',
  'cardNumber',
  'expiry',
  'cvc',
] as const

export type CheckoutField = (typeof CHECKOUT_FIELDS)[number]
export type CheckoutValues = Record<CheckoutField, string>
export type CheckoutErrors = Partial<Record<CheckoutField, string>>

export const EMPTY_CHECKOUT: CheckoutValues = Object.fromEntries(
  CHECKOUT_FIELDS.map((f) => [f, '']),
) as CheckoutValues

/** Labels, also used in the error summary at the top of the form. */
export const FIELD_LABELS: Record<CheckoutField, string> = {
  email: 'Email',
  firstName: 'First name',
  lastName: 'Last name',
  address: 'Address',
  city: 'Town or city',
  postcode: 'Postcode',
  country: 'Country',
  cardName: 'Name on card',
  cardNumber: 'Card number',
  expiry: 'Expiry date',
  cvc: 'Security code',
}

/** The demo ships to the UK and the EU (see the size guide copy). */
export const COUNTRIES = [
  'United Kingdom',
  'Ireland',
  'France',
  'Germany',
  'Netherlands',
  'Belgium',
  'Spain',
  'Portugal',
  'Italy',
  'Austria',
  'Denmark',
  'Sweden',
] as const

const digits = (value: string) => value.replace(/\D/g, '')

/** "4242424242424242" → "4242 4242 4242 4242" (max 19 digits). */
export function formatCardNumber(value: string): string {
  return digits(value)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** "1228" → "12/28"; a lone first digit above 1 becomes "0x/". */
export function formatExpiry(value: string): string {
  let d = digits(value).slice(0, 4)
  if (d.length === 1 && Number(d) > 1) d = `0${d}`
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}

type Validator = (value: string, now: Date) => string | undefined

const required =
  (message: string): Validator =>
  (value) =>
    value.trim() ? undefined : message

const validators: Record<CheckoutField, Validator> = {
  email: (v) => {
    if (!v.trim()) return 'Enter your email address'
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
      ? undefined
      : 'Enter a valid email, like name@example.com'
  },
  firstName: required('Enter your first name'),
  lastName: required('Enter your last name'),
  address: (v) => {
    if (!v.trim()) return 'Enter your street address'
    return v.trim().length >= 5 ? undefined : 'Enter the full street address, with the number'
  },
  city: required('Enter your town or city'),
  postcode: (v) => {
    if (!v.trim()) return 'Enter your postcode'
    return /^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$/.test(v.trim())
      ? undefined
      : 'Enter a valid postcode, like SW1A 1AA or 75001'
  },
  country: (v) => ((COUNTRIES as readonly string[]).includes(v) ? undefined : 'Choose a country'),
  cardName: required('Enter the name as it appears on the card'),
  cardNumber: (v) => {
    const d = digits(v)
    if (!d) return 'Enter the card number'
    return /^\d{13,19}$/.test(d) && !/[^\d ]/.test(v)
      ? undefined
      : 'Card numbers are 13 to 19 digits'
  },
  expiry: (v, now) => {
    if (!v.trim()) return 'Enter the expiry date'
    const match = /^(\d{2})\/(\d{2})$/.exec(v.trim())
    const month = Number(match?.[1])
    if (!match || month < 1 || month > 12) return 'Enter the expiry as MM/YY, like 08/29'
    // A card is valid until the end of its expiry month.
    const endOfMonth = new Date(2000 + Number(match[2]), month, 1)
    return endOfMonth > now ? undefined : 'This card has expired'
  },
  cvc: (v) => (/^\d{3,4}$/.test(v.trim()) ? undefined : 'Enter the 3 or 4 digit code on the back'),
}

export function validateField(
  field: CheckoutField,
  value: string,
  now: Date = new Date(),
): string | undefined {
  return validators[field](value, now)
}

export function validateCheckout(values: CheckoutValues, now: Date = new Date()): CheckoutErrors {
  const errors: CheckoutErrors = {}
  for (const field of CHECKOUT_FIELDS) {
    const error = validateField(field, values[field], now)
    if (error) errors[field] = error
  }
  return errors
}
