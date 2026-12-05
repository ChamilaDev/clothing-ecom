import { useId, useState } from 'react'
import { SortSelect, TryOnToggle } from '@/components/shop'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Slider,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui'
import { formatPrice } from '@/lib'
import type { SortOption } from '@/lib'
import { Specimen, StyleguideSection } from './StyleguideSection'

/** Tabs, accordion, switches, sliders and the sort select. All live, so states can be tried. */
export function ControlsShowcase() {
  const switchId = useId()
  const [inkOn, setInkOn] = useState(true)
  const [tryOn, setTryOn] = useState(false)
  const [range, setRange] = useState<[number, number]>([40, 140])
  const [sort, setSort] = useState<SortOption>('featured')

  return (
    <StyleguideSection
      id="controls"
      title="Controls"
      description="Tabs, accordions, switches, sliders and the sort select. Switches are 44×24 with a sliding thumb; the AI tone is only for Try-On. Sliders have a 44px hit area and a 24px thumb, and every thumb has its own label for screen readers."
    >
      <div className="grid gap-10 md:grid-cols-2">
        <Specimen label="Switch (ink)">
          <div className="flex min-h-11 items-center gap-3">
            <Switch id={switchId} checked={inkOn} onCheckedChange={setInkOn} />
            <label htmlFor={switchId} className="text-small font-medium text-ink">
              Email me when it's back
            </label>
          </div>
        </Specimen>
        <Specimen label="Switch (AI tone): Try-On toggle">
          <TryOnToggle checked={tryOn} onChange={setTryOn} />
        </Specimen>
        <Specimen label={`Range slider: ${formatPrice(range[0])} – ${formatPrice(range[1])}`}>
          <Slider
            min={20}
            max={200}
            step={1}
            minStepsBetweenThumbs={1}
            value={range}
            thumbLabels={['Minimum price', 'Maximum price']}
            onValueChange={(v) => setRange([v[0] ?? 20, v[1] ?? 200])}
          />
        </Specimen>
        <Specimen label="Sort select (native, styled)">
          <SortSelect value={sort} onChange={setSort} showLabel className="max-w-xs" />
        </Specimen>
        <Specimen label="Tabs (segmented, arrow keys move between tabs)">
          <Tabs defaultValue="photos">
            <TabsList aria-label="Example tabs">
              <TabsTrigger value="photos">Photos</TabsTrigger>
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="reviews">Reviews</TabsTrigger>
            </TabsList>
            <TabsContent value="photos" className="mt-4 text-small text-body">
              The product gallery lives here.
            </TabsContent>
            <TabsContent value="details" className="mt-4 text-small text-body">
              Fabric, fit and care.
            </TabsContent>
            <TabsContent value="reviews" className="mt-4 text-small text-body">
              What people say.
            </TabsContent>
          </Tabs>
        </Specimen>
        <Specimen label="Accordion (hairlines, plus turns into a cross)">
          <Accordion type="multiple" defaultValue={['details']}>
            <AccordionItem value="details">
              <AccordionTrigger>Details</AccordionTrigger>
              <AccordionContent>260 gsm cotton jersey. Machine wash at 30°.</AccordionContent>
            </AccordionItem>
            <AccordionItem value="shipping">
              <AccordionTrigger>Shipping and returns</AccordionTrigger>
              <AccordionContent>Free delivery over $100 and free 30-day returns.</AccordionContent>
            </AccordionItem>
          </Accordion>
        </Specimen>
      </div>
    </StyleguideSection>
  )
}
