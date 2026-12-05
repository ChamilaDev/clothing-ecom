import { ProductCard } from '@/components/product'
import { ImagePlaceholder } from '@/components/ui'
import { products } from '@/data'
import { Specimen, StyleguideSection } from './StyleguideSection'

export function ImageShowcase() {
  return (
    <>
      <StyleguideSection
        id="placeholders"
        title="Image placeholders"
        description="Flat neutral blocks at the right aspect ratio, with a faint wordmark and a small caption. Used until real photos exist and whenever an image fails to load. Product placeholders are tinted with the colour's hex (mixed 45% into the neutral tone); the caption colour adjusts to stay readable."
      >
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
          <Specimen label="Product 4:5">
            <ImagePlaceholder ratio="4/5" label="Overshirt · Sand" />
          </Specimen>
          <Specimen label="Category / try-on 3:4">
            <ImagePlaceholder ratio="3/4" label="Outerwear" />
          </Specimen>
          <Specimen label="Editorial 3:2">
            <ImagePlaceholder ratio="3/2" label="Autumn edit" />
          </Specimen>
          <Specimen label="Swatch 1:1">
            <ImagePlaceholder ratio="1/1" label="Sand" />
          </Specimen>
        </div>
        <div className="mt-6 grid grid-cols-3 gap-4 md:grid-cols-6 md:gap-6">
          {[
            ['Off-white', '#EEEAE0'],
            ['Sand', '#D8C8A8'],
            ['Sage', '#9AA48A'],
            ['Rust', '#A4533A'],
            ['Navy', '#1F2A44'],
            ['Black', '#1A1A1A'],
          ].map(([name, hex]) => (
            <Specimen key={name} label={`Tint ${hex}`}>
              <ImagePlaceholder ratio="4/5" label={name} tint={hex} />
            </Specimen>
          ))}
        </div>
        <div className="mt-6">
          <Specimen label="Hero 16:9 (4:5 on phones)">
            <ImagePlaceholder ratio="16/9" label="Hero · Look 01" />
          </Specimen>
        </div>
      </StyleguideSection>

      <StyleguideSection
        id="cards"
        title="ProductCard"
        description="The reusable <ProductCard>: no box and no shadow; image, one badge (Try-On ready, then Sale, then New), wishlist heart, name, price and colour dots. The whole card is one link. All 30 dummy products are shown; until photos exist, each placeholder is tinted with the product's first colour."
      >
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {products.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} />
            </li>
          ))}
        </ul>
      </StyleguideSection>
    </>
  )
}
