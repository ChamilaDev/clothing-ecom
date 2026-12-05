import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui'
import type { Fit, Product } from '@/data'
import {
  FIT_FEEDBACK_LABELS,
  FIT_LABELS,
  FREE_SHIPPING_FROM,
  SHIPPING_FEE,
  formatPrice,
  type ReviewStats,
} from '@/lib'

const FIT_COPY: Record<Fit, string> = {
  slim: 'Cut close to the body through the chest and waist.',
  regular: 'Straight and easy: not tight, not loose.',
  relaxed: 'Roomy through the body, with a little extra length.',
  oversized:
    'Deliberately big, with dropped shoulders and a boxy body. Size down for a closer fit.',
}

type ProductAccordionsProps = {
  product: Product
  stats: ReviewStats
}

/** Details / Fit / Shipping. Details starts open; the rest stay folded to keep the column calm. */
export function ProductAccordions({ product, stats }: ProductAccordionsProps) {
  return (
    <Accordion type="multiple" defaultValue={['details']}>
      <AccordionItem value="details">
        <AccordionTrigger>Details</AccordionTrigger>
        <AccordionContent>
          <p>{product.description}</p>
          <ul className="mt-4 flex list-disc flex-col gap-1.5 pl-5 marker:text-subtle">
            {product.details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="fit">
        <AccordionTrigger>Fit</AccordionTrigger>
        <AccordionContent className="flex flex-col gap-3">
          <FitCopy product={product} />
          {stats.fit && (
            <p>
              <span className="font-medium text-ink">
                Reviewers say: {FIT_FEEDBACK_LABELS[stats.fit.verdict].toLowerCase()}
              </span>{' '}
              ({stats.fit.count} of {stats.fit.of}).
            </p>
          )}
        </AccordionContent>
      </AccordionItem>

      <AccordionItem value="shipping">
        <AccordionTrigger>Shipping and returns</AccordionTrigger>
        <AccordionContent>
          <ul className="flex flex-col gap-2">
            <li>
              Free standard delivery on orders over {formatPrice(FREE_SHIPPING_FROM)} (3–5 working
              days), otherwise {formatPrice(SHIPPING_FEE)}.
            </li>
            <li>Free returns within 30 days, unworn and with tags on.</li>
            <li className="text-subtle">
              This is a demo store: no real orders, payments or deliveries.
            </li>
          </ul>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}

function FitCopy({ product }: { product: Product }) {
  if (product.fit) {
    return (
      <>
        <p>
          <span className="font-medium text-ink">{FIT_LABELS[product.fit]} fit.</span>{' '}
          {FIT_COPY[product.fit]}
        </p>
        <p>The model in the photos is 185 cm tall and wears size M (or 32 in trousers).</p>
      </>
    )
  }
  if (product.category === 'shoes') {
    return <p>EU sizing. Fits true to size; if you are between sizes, go half a size up.</p>
  }
  if (product.sizes.length === 1) return <p>One size, made to fit most.</p>
  return <p>Pick your usual trouser waist size. See the size guide for exact lengths.</p>
}
