import { Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui'
import { tryOnLink } from '@/data'

type TryOnPillProps = {
  className?: string
}

/** The header's AI Try-On call to action: a filled pill in the AI accent colour. */
export function TryOnPill({ className }: TryOnPillProps) {
  return (
    <Button asChild variant="ai" size="sm" className={className}>
      <Link to={tryOnLink.to}>
        <Sparkles aria-hidden="true" />
        {tryOnLink.label}
      </Link>
    </Button>
  )
}
