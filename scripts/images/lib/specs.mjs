/*
 * How each catalog product is drawn. Keys are product slugs (src/data/products.ts); anything
 * missing falls back to a plain drawing for its category.
 */

const tee = {
  kind: 'top',
  layer: 'top',
  sleeve: 'short',
  neck: 'crew',
  fit: 'regular',
  length: 'tee',
  texture: 'jersey',
}
const shirt = {
  kind: 'top',
  layer: 'top',
  sleeve: 'long',
  neck: 'shirt',
  fit: 'regular',
  length: 'shirt',
  hem: 'tail',
  placket: true,
  buttonCount: 7,
  cuffs: 'shirt',
}
const outer = { kind: 'top', layer: 'outer', sleeve: 'long', fit: 'regular', length: 'outer' }

export const SPECS = {
  'heavyweight-boxy-tee': { ...tee, fit: 'oversized', length: 'boxy' },
  'pima-crew-tee': { ...tee },
  'garment-dyed-pocket-tee': { ...tee, fit: 'relaxed', pocket: 'chest' },
  'waffle-long-sleeve-tee': { ...tee, sleeve: 'long', cuffs: 'rib', texture: 'waffle' },
  'ribbed-cotton-tank': {
    ...tee,
    sleeve: 'none',
    neck: 'tank',
    fit: 'slim',
    length: 'tank',
    texture: 'rib',
  },

  'knitted-cotton-polo': {
    ...tee,
    neck: 'polo',
    placket: true,
    buttonCount: 3,
    hemBand: true,
    cuffs: 'rib',
    texture: 'knit',
  },
  'classic-pique-polo': {
    ...tee,
    neck: 'polo',
    placket: true,
    buttonCount: 2,
    texture: 'pique',
    tipping: '#F4F1EA',
  },
  'open-collar-resort-polo': {
    ...tee,
    neck: 'camp',
    fit: 'relaxed',
    placket: 'short',
    buttonCount: 2,
    hemBand: true,
    texture: 'knit',
  },
  'merino-long-sleeve-polo': {
    ...tee,
    sleeve: 'long',
    fit: 'slim',
    neck: 'polo',
    placket: true,
    buttonCount: 3,
    hemBand: true,
    cuffs: 'rib',
    texture: 'merino',
  },

  'oxford-button-down-shirt': {
    ...shirt,
    buttonDown: true,
    pocket: 'shirt',
    texture: 'oxford',
    boxPleat: true,
  },
  'linen-camp-collar-shirt': {
    ...shirt,
    sleeve: 'short',
    neck: 'camp',
    fit: 'relaxed',
    hem: 'straight',
    cuffs: undefined,
    buttonCount: 5,
    texture: 'linen',
  },
  'brushed-flannel-check-shirt': { ...shirt, pocket: 'two-flap', texture: 'check' },
  'poplin-dress-shirt': { ...shirt, fit: 'slim', texture: 'plain' },
  'corduroy-shirt': { ...shirt, pocket: 'two-flap', texture: 'cord', hem: 'straight' },

  'relaxed-wool-overshirt': {
    ...outer,
    neck: 'shirt',
    fit: 'relaxed',
    placket: true,
    buttonCount: 6,
    pocket: 'two-flap',
    cuffs: 'shirt',
    texture: 'wool',
  },
  'cotton-chore-jacket': {
    ...outer,
    neck: 'shirt',
    placket: true,
    buttonCount: 5,
    pocket: 'chore',
    texture: 'twill',
  },
  'quilted-liner-jacket': {
    ...outer,
    neck: 'round',
    placket: true,
    buttonCount: 6,
    buttons: 'snap',
    binding: true,
    cuffs: 'rib',
    texture: 'quilt',
  },
  'unstructured-wool-blazer': {
    ...outer,
    neck: 'lapel',
    length: 'blazer',
    pocket: 'blazer',
    texture: 'wool',
    buttons: 'horn',
  },
  'lightweight-rain-parka': {
    ...outer,
    neck: 'hood',
    fit: 'relaxed',
    length: 'parka',
    placket: 'zip',
    pocket: 'parka',
    texture: 'nylon',
  },

  'pleated-wide-trouser': {
    kind: 'bottom',
    width: 'wide',
    pleats: true,
    crease: true,
    texture: 'wool',
  },
  'relaxed-chino': { kind: 'bottom', width: 'relaxed', texture: 'twill' },
  'drawstring-linen-trouser': {
    kind: 'bottom',
    width: 'relaxed',
    drawstring: true,
    texture: 'linen',
  },
  'straight-selvedge-jeans': {
    kind: 'bottom',
    width: 'straight',
    style: 'jeans',
    cuff: true,
    texture: 'denim',
  },

  'suede-derby-shoe': { kind: 'shoes', shoe: 'derby' },
  'leather-court-sneaker': { kind: 'shoes', shoe: 'sneaker' },
  'canvas-low-top': { kind: 'shoes', shoe: 'canvas' },
  'leather-chelsea-boot': { kind: 'shoes', shoe: 'chelsea' },

  'merino-beanie': { kind: 'beanie' },
  'leather-belt': { kind: 'belt' },
  'canvas-tote-bag': { kind: 'tote' },
}

const BY_CATEGORY = {
  tees: tee,
  polos: { ...tee, neck: 'polo', placket: true, buttonCount: 2 },
  shirts: shirt,
  outerwear: { ...outer, neck: 'shirt', placket: true, buttonCount: 5 },
  trousers: { kind: 'bottom', width: 'relaxed', texture: 'twill' },
  shoes: { kind: 'shoes', shoe: 'sneaker' },
  accessories: { kind: 'tote' },
}

export function specFor(product) {
  const base = SPECS[product.slug] ?? BY_CATEGORY[product.category] ?? tee
  return { ...base, fit: base.kind === 'top' ? (base.fit ?? product.fit ?? 'regular') : base.fit }
}

/** Sneaker heel-tab accent, from the colour name ("Off-white Green"). */
export function accentFor(colourName) {
  if (/green/i.test(colourName)) return '#4E6B52'
  return undefined
}
