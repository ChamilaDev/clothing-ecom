import { useState, type FormEvent } from 'react'
import { Check } from 'lucide-react'
import { Button, TextField } from '@/components/ui'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Newsletter signup. Front-end only: nothing is sent anywhere. */
export function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string>()
  const [done, setDone] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!EMAIL_PATTERN.test(email.trim())) {
      setError('Enter a valid email address, like name@example.com')
      return
    }
    setError(undefined)
    setDone(true)
  }

  if (done) {
    return (
      <p role="status" className="flex items-start gap-3 text-copy text-ink">
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-success text-white">
          <Check aria-hidden="true" className="size-4" />
        </span>
        <span>
          You’re on the list.{' '}
          <span className="text-subtle">(Demo store: no email was actually sent.)</span>
        </span>
      </p>
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="w-full">
      <TextField
        label="Email address"
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(event) => {
          setEmail(event.target.value)
          if (error) setError(undefined)
        }}
        error={error}
        action={
          <Button type="submit" className="shrink-0">
            Sign up
          </Button>
        }
      />
    </form>
  )
}
