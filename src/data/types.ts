/* ------------------------------------------------------------------ */
/* Catalog                                                             */
/* ------------------------------------------------------------------ */

export const CATEGORIES = [
  'tees',
  'polos',
  'shirts',
  'trousers',
  'outerwear',
  'shoes',
  'accessories',
] as const
export type Category = (typeof CATEGORIES)[number]

/** Route-only groupings used by `/shop/:category` on top of the real categories. */
export const VIRTUAL_CATEGORIES = ['all', 'new', 'clothing', 'sale'] as const
export type VirtualCategory = (typeof VIRTUAL_CATEGORIES)[number]
export type ShopCategory = Category | VirtualCategory

/** Broad colour group, used by the colour filter and the stylist (a "Sand" tee is `beige`). */
export type ColourFamily =
  'black' | 'white' | 'grey' | 'beige' | 'brown' | 'navy' | 'blue' | 'green' | 'red' | 'pink'

/** How a garment fits. Shoes and accessories have no fit. */
export const FITS = ['slim', 'regular', 'relaxed', 'oversized'] as const
export type Fit = (typeof FITS)[number]

export const APPAREL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const
export const WAIST_SIZES = ['28', '30', '32', '34', '36', '38'] as const
export const SHOE_SIZES = ['40', '41', '42', '43', '44', '45', '46'] as const
export const ACCESSORY_SIZES = ['One size', 'S/M', 'L/XL'] as const

export type ApparelSize = (typeof APPAREL_SIZES)[number]
export type WaistSize = (typeof WAIST_SIZES)[number]
export type ShoeSize = (typeof SHOE_SIZES)[number]
export type AccessorySize = (typeof ACCESSORY_SIZES)[number]
export type Size = ApparelSize | WaistSize | ShoeSize | AccessorySize

/** The photos every colour has, in gallery order: <slug>-1.webp is front, -2 back, and so on. */
export const PHOTO_VIEWS = ['Front', 'Back', 'Detail', 'Worn'] as const
export type PhotoView = (typeof PHOTO_VIEWS)[number]

export type Colour = {
  /** Display name, e.g. "Faded Olive". */
  name: string
  /** URL-safe name, used in image paths and the `?colour=` param. */
  slug: string
  hex: string
  family: ColourFamily
  /** Product photos for this colour, in PHOTO_VIEWS order (currently one). Paths under /products/. */
  images: string[]
}

/** IDM-VTON garment category. */
export type GarmentType = 'top' | 'bottom' | 'outer'

export type TryOnInfo = {
  /** Flat garment image sent to the try-on model. Path under /products/. */
  garmentImage: string
  type: GarmentType
}

export type Product = {
  id: string
  slug: string
  name: string
  category: Category
  /** Clothing only. */
  fit?: Fit
  /** Price in US dollars. */
  price: number
  /** Present when the product is on sale; always lower than `price`. */
  salePrice?: number
  colours: Colour[]
  sizes: Size[]
  /** Sizes shown but disabled on the product page. */
  soldOutSizes?: Size[]
  /** One or two sentences for cards and the product page intro. */
  description: string
  /** Bullet points: fabric, fit, care. */
  details: string[]
  /** Free-form tags for search and the stylist: occasions, seasons, materials. */
  tags: string[]
  isNew: boolean
  /** ISO date the product was added; drives "Newest" sorting. */
  addedAt: string
  /** Set when the product works in the AI Try-On Studio. */
  tryOn?: TryOnInfo
  /** Optional GLB model for the 3D viewer. Path under /3d/. */
  model3d?: string
}

/* ------------------------------------------------------------------ */
/* Reviews                                                             */
/* ------------------------------------------------------------------ */

export type Rating = 1 | 2 | 3 | 4 | 5
export type FitFeedback = 'runs-small' | 'true-to-size' | 'runs-large'

export type Review = {
  id: string
  productId: string
  name: string
  rating: Rating
  title: string
  text: string
  /** ISO date. */
  date: string
  sizeBought?: Size
  fit?: FitFeedback
}

/* ------------------------------------------------------------------ */
/* AI Try-On                                                           */
/* ------------------------------------------------------------------ */

export const ANGLES = ['front', 'left', 'back', 'right'] as const
export type Angle = (typeof ANGLES)[number]

/** One image per angle, in turntable order: front → left → back → right. */
export type AngleImages = Record<Angle, string>

export type DemoModel = {
  id: string
  name: string
  /** Short line for the picker, e.g. "185 cm · wears M". */
  description: string
  height: number
  usualSize: ApparelSize
  photos: AngleImages
}

/** A pre-made try-on result: one demo model wearing one product in one colour. */
export type Look = {
  id: string
  modelId: string
  productId: string
  /** Colour slug of the product the result was generated with. */
  colour: string
  results: AngleImages
}

/* ------------------------------------------------------------------ */
/* AI Stylist (scripted)                                               */
/* ------------------------------------------------------------------ */

export type StylistRuleKind = 'occasion' | 'colour' | 'item'

export type StylistRule = {
  id: string
  kind: StylistRuleKind
  /** Lower-case words or phrases that trigger the rule, e.g. ["wedding", "black tie"]. */
  keywords: string[]
  /** Which products the rule recommends. All given conditions must match. */
  match: {
    categories?: Category[]
    tags?: string[]
    colourFamilies?: ColourFamily[]
  }
  /** Reply shown above the product cards. */
  reply: string
}
