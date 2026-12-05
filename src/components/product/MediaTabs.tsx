import { memo } from 'react'
import { Box, Images, Sparkles } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui'
import type { Colour, Product } from '@/data'
import { OnYouPanel } from './OnYouPanel'
import { ProductGallery } from './ProductGallery'
import { Viewer3DPlaceholder } from './Viewer3DPlaceholder'
import { FEATURES } from '@/config/features'

type MediaTabsProps = {
  product: Product
  colour: Colour
}

/** Photos / 3D view / On you (AI). The AI tab only appears for try-on-ready products, with the AI Try-On on. */
export const MediaTabs = memo(function MediaTabs({ product, colour }: MediaTabsProps) {
  const onYou = FEATURES.aiTryOn && Boolean(product.tryOn)
  return (
    <Tabs defaultValue="photos">
      {/* On desktop everything lines up with the main photo, past the thumbnail column. */}
      <TabsList aria-label="Product media" className="mb-4 lg:ml-24">
        <TabsTrigger value="photos">
          <Images aria-hidden="true" />
          Photos
        </TabsTrigger>
        <TabsTrigger value="3d">
          <Box aria-hidden="true" />
          3D view
        </TabsTrigger>
        {onYou && (
          <TabsTrigger
            value="on-you"
            className="text-ai hover:text-ai-strong data-[state=active]:bg-ai data-[state=active]:text-white"
          >
            <Sparkles aria-hidden="true" />
            On you (AI)
          </TabsTrigger>
        )}
      </TabsList>
      <TabsContent value="photos">
        <ProductGallery key={colour.slug} product={product} colour={colour} />
      </TabsContent>
      <TabsContent value="3d" className="lg:ml-24">
        <Viewer3DPlaceholder product={product} />
      </TabsContent>
      {onYou && (
        <TabsContent value="on-you" className="lg:ml-24">
          <OnYouPanel product={product} />
        </TabsContent>
      )}
    </Tabs>
  )
})
