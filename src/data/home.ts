import type { Category } from './types'

/** Home page content that isn't derived from the catalog. */

export type CategoryTile = {
  category: Category
  /** Product whose image (or tinted placeholder) represents the category. */
  coverSlug: string
}

export const categoryTiles: CategoryTile[] = [
  { category: 'outerwear', coverSlug: 'relaxed-wool-overshirt' },
  { category: 'shirts', coverSlug: 'linen-camp-collar-shirt' },
  { category: 'tees', coverSlug: 'pima-crew-tee' },
  { category: 'trousers', coverSlug: 'relaxed-chino' },
  { category: 'shoes', coverSlug: 'suede-derby-shoe' },
]

/** The hero's before/after: a demo model and a try-on-ready product with a pre-made look. */
export const heroLook = {
  modelId: 'kai',
  productSlug: 'relaxed-wool-overshirt',
}

export const tryOnSteps = [
  {
    title: 'Add a photo',
    text: 'Pick one of our demo models or use a photo of yourself. Add four angles to unlock the 360° view.',
  },
  {
    title: 'Pick a garment',
    text: 'Choose any piece marked Try-On ready, in the colour you like.',
  },
  {
    title: 'See it on you in 360°',
    text: 'Compare before and after, then drag to spin the look all the way round.',
  },
] as const

export const stylistTeaser = {
  question: 'I’ve got a summer wedding in Italy. What should I wear?',
  reply:
    'Go for breathable linen in a soft neutral: cool in the heat and still sharp. These two work together:',
  productSlugs: ['linen-camp-collar-shirt', 'pleated-wide-trouser'],
}

/** Hero images when the AI Try-On is switched off: a tall and a wide editorial photo. */
export const heroEditorial = {
  images: [
    {
      src: '/hero/look-standing.webp',
      alt: 'A man in an olive shirt jacket, a zigzag knit polo, pale pleated trousers and white sneakers',
    },
    {
      src: '/hero/look-reclining.webp',
      alt: 'A man in sunglasses, a navy dot-print shirt and beige chinos, reclining on the studio floor',
    },
  ],
  caption: 'The new season, styled.',
} as const

/** "The essentials": the pieces most people start with. */
export const essentialSlugs = [
  'pima-crew-tee',
  'oxford-button-down-shirt',
  'relaxed-chino',
  'leather-court-sneaker',
]

/** A seasonal edit: two products shown side by side with a short story. */
export const seasonEdit = {
  eyebrow: 'The summer edit',
  title: 'Light layers for warm days',
  text: 'Breathable linen and fluid, wide-leg trousers in easy colours. A short-sleeve shirt and a pleated trouser that work together or apart, from the city to the coast.',
  cta: { label: 'Shop the edit', to: '/shop/clothing' },
  pieces: [
    { productSlug: 'linen-camp-collar-shirt', colourSlug: 'sky-blue', view: 0 },
    { productSlug: 'pleated-wide-trouser', colourSlug: 'off-white', view: 0 },
  ],
}

export const brandValues = [
  {
    title: 'Natural fabrics',
    text: 'Cotton, linen, wool and leather, chosen to soften and wear in, not wear out.',
  },
  {
    title: 'Fit you can trust',
    text: 'Clear size guides on every piece, and real reviews that say how it fits.',
  },
  {
    title: 'Free returns',
    text: 'Free shipping over $100 and 30 days to change your mind.',
  },
  {
    title: 'Fewer, better pieces',
    text: 'Quiet designs in colours that work together, made to last for years.',
  },
] as const
