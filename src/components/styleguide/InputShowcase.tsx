import { Button, TextField } from '@/components/ui'
import { NewsletterForm } from '@/components/layout'
import { Specimen, StyleguideSection } from './StyleguideSection'

export function InputShowcase() {
  return (
    <StyleguideSection
      id="inputs"
      title="Inputs"
      description="48px tall, 8px radius, label above. Errors turn the border red and are linked to the field for screen readers."
    >
      <div className="grid gap-10 md:grid-cols-2">
        <TextField label="Full name" placeholder="Alex Morgan" autoComplete="off" />
        <TextField
          label="Postcode"
          placeholder="SW1A 1AA"
          hint="We only ship to the UK and EU in this demo."
          autoComplete="off"
        />
        <TextField
          label="Email address"
          type="email"
          defaultValue="alex@"
          error="Enter a valid email address, like name@example.com"
          autoComplete="off"
        />
        <TextField label="Promo code" defaultValue="HUE10" disabled autoComplete="off" />
        <TextField
          label="Promo code with action"
          placeholder="HUE10"
          autoComplete="off"
          action={
            <Button variant="outline" className="shrink-0">
              Apply
            </Button>
          }
        />
        <Specimen label="Newsletter form (live: try submitting)">
          <NewsletterForm />
        </Specimen>
      </div>
    </StyleguideSection>
  )
}
