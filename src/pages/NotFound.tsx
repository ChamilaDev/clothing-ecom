import { Link } from 'react-router'
import { PlaceholderPage } from '@/components/layout'

export function NotFoundPage() {
  return (
    <PlaceholderPage title="Page not found" route="404">
      <Link to="/" className="mt-4 inline-flex min-h-11 items-center text-ink underline">
        Back to home
      </Link>
    </PlaceholderPage>
  )
}
