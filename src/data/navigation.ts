export type NavItem = {
  label: string
  to: string
  /** Styled in the sale colour. */
  sale?: boolean
}

export type FooterColumn = {
  title: string
  links: NavItem[]
}

export type PromoMessage = {
  text: string
  /** Optional link, e.g. to the Try-On Studio. */
  to?: string
  ai?: boolean
}

export const mainNav: NavItem[] = [
  { label: 'New In', to: '/shop/new' },
  { label: 'Clothing', to: '/shop/clothing' },
  { label: 'Shoes', to: '/shop/shoes' },
  { label: 'Accessories', to: '/shop/accessories' },
  { label: 'Collections', to: '/collections' },
  { label: 'Sale', to: '/shop/sale', sale: true },
]

export const tryOnLink: NavItem = { label: 'AI Try-On', to: '/try-on' }

export const promoMessages: PromoMessage[] = [
  { text: 'Free shipping over $100' },
  { text: 'Free 30-day returns' },
  { text: 'New season: shop new in', to: '/shop/new' },
]

export const footerColumns: FooterColumn[] = [
  {
    title: 'Shop',
    links: [
      { label: 'New In', to: '/shop/new' },
      { label: 'Clothing', to: '/shop/clothing' },
      { label: 'Shoes', to: '/shop/shoes' },
      { label: 'Accessories', to: '/shop/accessories' },
      { label: 'Sale', to: '/shop/sale' },
    ],
  },
  {
    title: 'Explore',
    links: [
      { label: 'Collections', to: '/collections' },
      { label: 'Bestsellers', to: '/shop/all?sort=featured' },
      { label: 'Wishlist', to: '/wishlist' },
      { label: 'Your bag', to: '/cart' },
    ],
  },
  {
    // These pages are not in the plan yet; they fall through to the 404 page for now.
    title: 'Help',
    links: [
      { label: 'Shipping & returns', to: '/help/shipping' },
      { label: 'Size guide', to: '/help/size-guide' },
      { label: 'FAQ', to: '/help/faq' },
      { label: 'Contact', to: '/help/contact' },
    ],
  },
  {
    title: 'About',
    links: [
      { label: 'About Hue & Co', to: '/about' },
      { label: 'Our fabrics', to: '/about/fabrics' },
      { label: 'Credits', to: '/about/credits' },
    ],
  },
]
