const wholeDollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

const withCents = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
})

/** "$148" for whole amounts, "$133.20" when there are cents (e.g. after a promo code). */
export function formatPrice(amount: number): string {
  const rounded = Math.round(amount * 100) / 100
  return Number.isInteger(rounded) ? wholeDollars.format(rounded) : withCents.format(rounded)
}

/** "−30%" with a real minus sign. */
export function formatDiscount(percent: number): string {
  return `−${Math.round(percent)}%`
}

const dateFormat = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** "Nov 26, 2026" from an ISO date. */
export function formatDate(isoDate: string): string {
  return dateFormat.format(new Date(`${isoDate}T12:00:00`))
}
