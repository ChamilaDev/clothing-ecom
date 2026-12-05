import { demoModels } from './demoModels'
import { products } from './products'
import { ANGLES, type AngleImages, type Look } from './types'

/*
 * Pre-made try-on results: every demo model × every try-on-ready product, in the product's
 * first colour (the one its garment image shows). 4 models × 18 products = 72 looks.
 *
 *   /looks/<model-id>/<product-slug>/<angle>.webp
 */

const resultPaths = (modelId: string, productSlug: string): AngleImages =>
  Object.fromEntries(
    ANGLES.map((angle) => [angle, `/looks/${modelId}/${productSlug}/${angle}.webp`]),
  ) as AngleImages

export const looks: Look[] = demoModels.flatMap((model) =>
  products
    .filter((product) => product.tryOn)
    .map((product) => ({
      id: `${model.id}-${product.slug}`,
      modelId: model.id,
      productId: product.id,
      colour: product.colours[0]?.slug ?? '',
      results: resultPaths(model.id, product.slug),
    })),
)
