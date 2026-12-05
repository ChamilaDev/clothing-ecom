import { Badge, TryOnBadge } from '@/components/ui'
import { StyleguideSection } from './StyleguideSection'

export function BadgeShowcase() {
  return (
    <StyleguideSection
      id="badges"
      title="Badges"
      description="Small uppercase pills. At most one per product card."
    >
      <ul className="flex flex-wrap items-center gap-3">
        <li>
          <TryOnBadge />
        </li>
        <li>
          <Badge variant="new">New</Badge>
        </li>
        <li>
          <Badge variant="sale">−30%</Badge>
        </li>
        <li>
          <Badge variant="neutral">Limited</Badge>
        </li>
        <li>
          <Badge variant="soldout">Sold out</Badge>
        </li>
        <li>
          <Badge variant="success">In stock</Badge>
        </li>
      </ul>
    </StyleguideSection>
  )
}
