import type { Category } from './types'

/*
 * Size guide tables for the product page. Body measurements in centimetres (fictional, but
 * consistent with common menswear sizing). One table per kind of sizing.
 */

export type SizeTable = {
  title: string
  /** How to measure, shown above the table. */
  intro: string
  /** First column is the size label. */
  columns: string[]
  rows: string[][]
}

export type SizeGuideKind = 'tops' | 'trousers' | 'shoes' | 'belts'

export const sizeGuides: Record<SizeGuideKind, SizeTable> = {
  tops: {
    title: 'Tops and outerwear',
    intro:
      'Measure around the fullest part of your chest, under the arms. If you are between sizes, size up for a relaxed fit.',
    columns: ['Size', 'Chest (cm)', 'Waist (cm)', 'Neck (cm)'],
    rows: [
      ['XS', '84–89', '71–76', '36'],
      ['S', '89–94', '76–81', '37'],
      ['M', '94–102', '81–89', '39'],
      ['L', '102–110', '89–97', '41'],
      ['XL', '110–118', '97–105', '43'],
      ['XXL', '118–126', '105–113', '45'],
    ],
  },
  trousers: {
    title: 'Trousers',
    intro:
      'Sizes are your waist in inches. Measure around your natural waist, where you usually wear your trousers.',
    columns: ['Size', 'Waist (cm)', 'Hip (cm)', 'Inside leg (cm)'],
    rows: [
      ['28', '71', '89', '81'],
      ['30', '76', '94', '81'],
      ['32', '81', '99', '81'],
      ['34', '86', '104', '81'],
      ['36', '91', '109', '81'],
      ['38', '97', '114', '81'],
    ],
  },
  shoes: {
    title: 'Shoes',
    intro: 'Stand on a sheet of paper and measure from your heel to your longest toe.',
    columns: ['EU', 'UK', 'US', 'Foot length (cm)'],
    rows: [
      ['40', '6.5', '7', '25.4'],
      ['41', '7', '8', '26.0'],
      ['42', '8', '9', '26.7'],
      ['43', '9', '10', '27.3'],
      ['44', '9.5', '10.5', '28.0'],
      ['45', '10.5', '11.5', '28.6'],
      ['46', '11', '12', '29.2'],
    ],
  },
  belts: {
    title: 'Belts',
    intro: 'Pick your usual trouser waist size. Each belt has five holes, 2.5 cm apart.',
    columns: ['Size', 'Trouser waist', 'Belt length (cm)'],
    rows: [
      ['S/M', '28–32', '95'],
      ['L/XL', '34–38', '110'],
    ],
  },
}

/** Which table a category uses. One-size accessories (beanie, tote) have none. */
export const sizeGuideFor: Partial<Record<Category, SizeGuideKind>> = {
  tees: 'tops',
  polos: 'tops',
  shirts: 'tops',
  outerwear: 'tops',
  trousers: 'trousers',
  shoes: 'shoes',
  accessories: 'belts',
}
