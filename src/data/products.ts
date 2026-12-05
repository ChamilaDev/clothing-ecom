import {
  APPAREL_SIZES,
  SHOE_SIZES,
  WAIST_SIZES,
  type Category,
  type Colour,
  type ColourFamily,
  type GarmentType,
  type Product,
  type Size,
} from './types'

/*
 * 20 dummy products for a fictional brand, one photo per colour. The photos are processed from
 * photos-incoming/ by `scripts/photos/process.mjs`. Missing files fall back to a tinted
 * <ImagePlaceholder>:
 *
 *   /products/<slug>/<colour-slug>-1.webp   main photo (4:5, white background)
 *   /products/<slug>/garment.webp           flat garment for the try-on (AI feature, off)
 */

type ColourSeed = readonly [name: string, hex: string, family: ColourFamily]

type ProductSeed = Omit<Product, 'id' | 'colours' | 'tryOn' | 'isNew' | 'addedAt'> & {
  colours: readonly ColourSeed[]
  /** Garment type when the product works in the Try-On Studio. */
  tryOn?: GarmentType
  isNew?: boolean
  addedAt?: string
}

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

function buildColour(productSlug: string, [name, hex, family]: ColourSeed): Colour {
  const slug = toSlug(name)
  return {
    name,
    slug,
    hex,
    family,
    images: [`/products/${productSlug}/${slug}-1.webp`],
  }
}

function buildProduct(seed: ProductSeed, index: number): Product {
  const { colours, tryOn, isNew = false, addedAt = '2026-09-01', ...rest } = seed
  return {
    ...rest,
    id: `p${String(index + 1).padStart(2, '0')}`,
    colours: colours.map((colour) => buildColour(seed.slug, colour)),
    isNew,
    addedAt,
    ...(tryOn && {
      tryOn: { garmentImage: `/products/${seed.slug}/garment.webp`, type: tryOn },
    }),
  }
}

const apparel: Size[] = [...APPAREL_SIZES]
const waist: Size[] = [...WAIST_SIZES]
const shoes: Size[] = [...SHOE_SIZES]
const oneSize: Size[] = ['One size']

const seeds: ProductSeed[] = [
  /* ---------------- Tees ---------------- */
  {
    slug: 'heavyweight-boxy-tee',
    name: 'Heavyweight Boxy Tee',
    category: 'tees',
    fit: 'oversized',
    price: 42,
    colours: [
      ['White', '#F7F6F2', 'white'],
      ['Black', '#1A1A1A', 'black'],
    ],
    sizes: apparel,
    description:
      'A dense 260 gsm cotton tee with a boxy cut, dropped shoulders and a sturdy rib collar.',
    details: ['100% organic cotton, 260 gsm', 'Boxy fit, slightly cropped', 'Machine wash cold'],
    tags: ['casual', 'everyday', 'weekend', 'cotton', 'summer', 'layering'],
    tryOn: 'top',
    isNew: true,
    addedAt: '2026-11-20',
  },
  {
    slug: 'pima-crew-tee',
    name: 'Pima Crew Tee',
    category: 'tees',
    fit: 'regular',
    price: 38,
    colours: [
      ['Charcoal', '#333436', 'grey'],
      ['Sand', '#D9C9A6', 'beige'],
      ['Burgundy', '#6A1F2E', 'red'],
      ['Teal', '#4F7F8C', 'blue'],
    ],
    sizes: apparel,
    soldOutSizes: ['XS'],
    description:
      'A smooth, fine-gauge crew neck in long-staple Pima cotton. The tee you reach for first.',
    details: ['100% Pima cotton, 180 gsm', 'Regular fit', 'Machine wash cold'],
    tags: ['casual', 'everyday', 'work', 'cotton', 'summer', 'layering', 'travel'],
    tryOn: 'top',
    addedAt: '2026-06-02',
  },
  {
    slug: 'ribbed-cotton-tank',
    name: 'Ribbed Cotton Tank',
    category: 'tees',
    fit: 'slim',
    price: 28,
    colours: [
      ['Red', '#A3202C', 'red'],
      ['White', '#F7F6F2', 'white'],
      ['Sky Blue', '#A9CBEB', 'blue'],
      ['Pink', '#F0B3C0', 'pink'],
    ],
    sizes: apparel,
    description: 'A close-fitting rib tank for hot days or as a base layer under an open shirt.',
    details: ['95% cotton, 5% elastane rib', 'Slim fit', 'Machine wash cold'],
    tags: ['casual', 'summer', 'holiday', 'layering', 'cotton'],
    addedAt: '2026-04-30',
  },

  /* ---------------- Polos ---------------- */
  {
    slug: 'knitted-cotton-polo',
    name: 'Knitted Cotton Polo',
    category: 'polos',
    fit: 'regular',
    price: 78,
    colours: [
      ['Burgundy', '#6E1E2B', 'red'],
      ['Black', '#1A1A1A', 'black'],
      ['Navy', '#1E2450', 'navy'],
      ['Cream', '#EEE8D8', 'white'],
    ],
    sizes: apparel,
    description:
      'An open-knit polo with a three-button placket. Smart enough for dinner, easy enough for the weekend.',
    details: ['100% cotton, mid-weight knit', 'Regular fit', 'Hand wash cold, dry flat'],
    tags: ['smart-casual', 'date', 'dinner', 'summer', 'knit', 'cotton'],
    tryOn: 'top',
    addedAt: '2026-07-08',
  },
  {
    slug: 'classic-pique-polo',
    name: 'Classic Piqué Polo',
    category: 'polos',
    fit: 'regular',
    price: 55,
    salePrice: 39,
    colours: [
      ['Royal Blue', '#2F5E9E', 'blue'],
      ['Forest', '#2C5B3A', 'green'],
      ['Navy', '#1F2A44', 'navy'],
      ['Coral', '#E39A87', 'pink'],
    ],
    sizes: apparel,
    description: 'Breathable cotton piqué with a crisp collar and split hem.',
    details: ['100% cotton piqué', 'Regular fit', 'Machine wash cold'],
    tags: ['smart-casual', 'work', 'summer', 'golf', 'cotton'],
    tryOn: 'top',
    addedAt: '2026-03-22',
  },

  /* ---------------- Shirts ---------------- */
  {
    slug: 'oxford-button-down-shirt',
    name: 'Oxford Button-Down Shirt',
    category: 'shirts',
    fit: 'regular',
    price: 72,
    colours: [
      ['Navy', '#22294A', 'navy'],
      ['Charcoal', '#55575A', 'grey'],
      ['Light Blue', '#A7BEEB', 'blue'],
    ],
    sizes: apparel,
    description: 'A soft, heavy Oxford cloth with a button-down collar that rolls just right.',
    details: ['100% cotton Oxford', 'Regular fit', 'Machine wash 30°'],
    tags: ['smart-casual', 'work', 'office', 'everyday', 'cotton'],
    tryOn: 'top',
    addedAt: '2026-02-11',
  },
  {
    slug: 'linen-camp-collar-shirt',
    name: 'Linen Camp-Collar Shirt',
    category: 'shirts',
    fit: 'relaxed',
    price: 85,
    colours: [
      ['Burgundy', '#7A1F2B', 'red'],
      ['Sky Blue', '#A9C8EA', 'blue'],
      ['Cobalt', '#2D5DB5', 'blue'],
    ],
    sizes: apparel,
    description:
      'Washed European linen with a relaxed camp collar and a straight hem to wear untucked.',
    details: ['100% European linen', 'Relaxed fit', 'Machine wash 30°, line dry'],
    tags: ['smart-casual', 'holiday', 'summer', 'wedding-guest', 'linen', 'date'],
    tryOn: 'top',
    isNew: true,
    addedAt: '2026-11-05',
  },
  {
    slug: 'brushed-flannel-check-shirt',
    name: 'Brushed Flannel Check Shirt',
    category: 'shirts',
    fit: 'regular',
    price: 78,
    salePrice: 55,
    colours: [
      ['Rust Check', '#B4643A', 'brown'],
      ['Black Check', '#2E2E2E', 'black'],
      ['Grey Check', '#C9C6BF', 'grey'],
    ],
    sizes: apparel,
    description: 'A brushed cotton flannel in a muted check. Soft, warm and easy to layer.',
    details: ['100% brushed cotton', 'Regular fit', 'Machine wash 30°'],
    tags: ['casual', 'weekend', 'autumn', 'winter', 'layering', 'cotton'],
    tryOn: 'top',
    addedAt: '2026-01-19',
  },

  /* ---------------- Outerwear ---------------- */
  {
    slug: 'relaxed-wool-overshirt',
    name: 'Relaxed Wool Overshirt',
    category: 'outerwear',
    fit: 'relaxed',
    price: 148,
    colours: [
      ['Olive', '#59633F', 'green'],
      ['Camel', '#C2A27A', 'beige'],
      ['Navy', '#26324A', 'navy'],
    ],
    sizes: apparel,
    description:
      'A brushed wool-blend overshirt with a boxy, easy fit. Wear it open as a light jacket.',
    details: ['60% wool, 40% recycled polyester', 'Relaxed fit', 'Dry clean or hand wash cold'],
    tags: ['smart-casual', 'weekend', 'autumn', 'winter', 'layering', 'wool', 'travel'],
    tryOn: 'outer',
    isNew: true,
    addedAt: '2026-11-25',
  },
  {
    slug: 'cotton-trucker-jacket',
    name: 'Cotton Trucker Jacket',
    category: 'outerwear',
    fit: 'regular',
    price: 128,
    colours: [
      ['Ecru', '#EDE4D0', 'beige'],
      ['Dark Denim', '#2F4466', 'navy'],
      ['Light Denim', '#8FB0D3', 'blue'],
    ],
    sizes: apparel,
    description:
      'A classic trucker jacket in sturdy cotton, with chest flap pockets and a cropped, boxy cut.',
    details: ['100% cotton, 12 oz', 'Regular fit, cropped', 'Machine wash cold'],
    tags: ['casual', 'weekend', 'spring', 'autumn', 'layering', 'cotton', 'denim'],
    tryOn: 'outer',
    addedAt: '2026-08-04',
  },
  {
    slug: 'unstructured-wool-blazer',
    name: 'Unstructured Wool Blazer',
    category: 'outerwear',
    fit: 'regular',
    price: 180,
    colours: [
      ['Brown Herringbone', '#6B5240', 'brown'],
      ['Navy Tweed', '#2F3C55', 'navy'],
      ['Tan Check', '#8A6C50', 'brown'],
    ],
    sizes: apparel,
    description:
      'A soft, textured wool-blend blazer with no shoulder pads and a natural shoulder. Dresses up denim.',
    details: ['70% wool, 30% polyester tweed', 'Regular fit, half-lined', 'Dry clean only'],
    tags: ['smart', 'work', 'office', 'wedding-guest', 'dinner', 'date', 'interview', 'wool'],
    tryOn: 'outer',
    addedAt: '2026-09-09',
  },
  {
    slug: 'lightweight-rain-jacket',
    name: 'Lightweight Rain Jacket',
    category: 'outerwear',
    fit: 'relaxed',
    price: 165,
    colours: [
      ['Orange', '#F07A1E', 'red'],
      ['Navy', '#1C2340', 'navy'],
      ['Lime', '#C9E52A', 'green'],
    ],
    sizes: apparel,
    description:
      'A packable, water-repellent hooded jacket with a drawcord hem. Rolls into its own pocket.',
    details: ['Water-repellent recycled nylon', 'Relaxed fit', 'Machine wash cold'],
    tags: ['casual', 'travel', 'spring', 'autumn', 'rain', 'technical'],
    tryOn: 'outer',
    isNew: true,
    addedAt: '2026-11-28',
  },

  /* ---------------- Trousers ---------------- */
  {
    slug: 'pleated-wide-trouser',
    name: 'Pleated Wide Trouser',
    category: 'trousers',
    fit: 'relaxed',
    price: 118,
    salePrice: 89,
    colours: [
      ['Off-white', '#EEEAE0', 'white'],
      ['Brown', '#6B4A32', 'brown'],
      ['Charcoal', '#3A3A3A', 'grey'],
    ],
    sizes: waist,
    description: 'Double pleats and a wide, fluid leg in a soft wool-feel twill.',
    details: [
      '64% polyester, 34% viscose, 2% elastane',
      'Wide leg, high rise',
      'Machine wash cold',
    ],
    tags: ['smart', 'smart-casual', 'work', 'dinner', 'date', 'evening'],
    addedAt: '2026-03-03',
  },
  {
    slug: 'relaxed-chino',
    name: 'Relaxed Chino',
    category: 'trousers',
    fit: 'relaxed',
    price: 88,
    colours: [
      ['Khaki', '#C8B48C', 'beige'],
      ['Black', '#1A1A1A', 'black'],
      ['Sand', '#D8C9A4', 'beige'],
    ],
    sizes: waist,
    description: 'A roomy, tapered chino in garment-washed cotton twill. Dresses up or down.',
    details: ['98% cotton, 2% elastane', 'Relaxed, tapered leg', 'Machine wash cold'],
    tags: ['smart-casual', 'casual', 'work', 'everyday', 'weekend', 'cotton'],
    addedAt: '2026-06-19',
  },
  {
    slug: 'straight-selvedge-jeans',
    name: 'Straight Selvedge Jeans',
    category: 'trousers',
    fit: 'regular',
    price: 120,
    colours: [
      ['Indigo', '#24365C', 'navy'],
      ['Black', '#1A1A1A', 'black'],
    ],
    sizes: waist,
    soldOutSizes: ['28'],
    description: 'Rigid 13.5 oz selvedge denim in a straight, mid-rise cut that fades with you.',
    details: [
      '100% cotton selvedge denim, 13.5 oz',
      'Straight leg, mid rise',
      'Wash rarely, inside out',
    ],
    tags: ['casual', 'everyday', 'weekend', 'date', 'denim'],
    addedAt: '2026-07-25',
  },

  /* ---------------- Shoes ---------------- */
  {
    slug: 'suede-derby-shoe',
    name: 'Suede Derby Shoe',
    category: 'shoes',
    price: 170,
    colours: [
      ['Off-white', '#E9E5DC', 'white'],
      ['Tan', '#A57B57', 'brown'],
      ['Dark Brown', '#4A2E22', 'brown'],
    ],
    sizes: shoes,
    description: 'A soft suede derby on a light rubber sole. Smart without trying.',
    details: ['Calf suede upper, leather lining', 'Rubber sole', 'Fits true to size'],
    tags: ['smart', 'smart-casual', 'work', 'wedding-guest', 'dinner', 'date', 'leather'],
    addedAt: '2026-04-12',
  },
  {
    slug: 'leather-court-sneaker',
    name: 'Leather Court Sneaker',
    category: 'shoes',
    price: 135,
    colours: [
      ['White', '#F7F6F2', 'white'],
      ['Tan', '#A65E35', 'brown'],
      ['Black', '#1A1A1A', 'black'],
    ],
    sizes: shoes,
    soldOutSizes: ['46'],
    description: 'A minimal low-top in full-grain leather with a stitched cup sole.',
    details: ['Full-grain leather upper', 'Stitched rubber cup sole', 'Fits true to size'],
    tags: ['casual', 'smart-casual', 'everyday', 'weekend', 'travel', 'leather'],
    addedAt: '2026-05-28',
  },
  {
    slug: 'leather-brogue-boot',
    name: 'Leather Brogue Boot',
    category: 'shoes',
    price: 180,
    colours: [
      ['Cognac', '#A8541F', 'brown'],
      ['Dark Brown', '#4A3226', 'brown'],
      ['Grey', '#6E6A66', 'grey'],
    ],
    sizes: shoes,
    description:
      'A lace-up boot with brogue detailing on a chunky rubber sole. Built for cold, wet weekends.',
    details: ['Leather upper', 'Lug rubber sole', 'Fits true to size'],
    tags: ['smart', 'smart-casual', 'evening', 'autumn', 'winter', 'dinner', 'leather'],
    addedAt: '2026-10-21',
  },

  /* ---------------- Accessories ---------------- */
  {
    slug: 'merino-beanie',
    name: 'Merino Beanie',
    category: 'accessories',
    price: 32,
    colours: [
      ['Black', '#1A1A1A', 'black'],
      ['Orange', '#F06A1E', 'red'],
      ['Grey Melange', '#8E8C8A', 'grey'],
    ],
    sizes: oneSize,
    description: 'A fine-rib merino beanie with a deep turn-up. Warm, never itchy.',
    details: ['100% merino wool', 'One size', 'Hand wash cold'],
    tags: ['casual', 'autumn', 'winter', 'wool', 'gift'],
    addedAt: '2026-10-28',
  },
  {
    slug: 'canvas-tote-bag',
    name: 'Canvas Tote Bag',
    category: 'accessories',
    price: 45,
    colours: [
      ['Ecru Green', '#EDE7D6', 'beige'],
      ['Black', '#1A1A1A', 'black'],
      ['Ecru Black', '#EDE7D6', 'beige'],
    ],
    sizes: oneSize,
    description:
      'A heavy canvas tote with an inner pocket and long handles that sit on the shoulder.',
    details: ['Heavy cotton canvas, 16 oz', 'Inner zip pocket', '40 × 38 × 12 cm'],
    tags: ['casual', 'everyday', 'travel', 'gift'],
    isNew: true,
    addedAt: '2026-11-15',
  },
]

export const products: Product[] = seeds.map(buildProduct)

/** Categories in menu order, with display names. */
export const categoryLabels: Record<Category, string> = {
  tees: 'Tees',
  polos: 'Polos',
  shirts: 'Shirts',
  trousers: 'Trousers',
  outerwear: 'Outerwear',
  shoes: 'Shoes',
  accessories: 'Accessories',
}
