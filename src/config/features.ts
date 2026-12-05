/**
 * Feature switches. The AI features (Try-On Studio with its 360° view, and the AI Stylist) are
 * built but turned off: with a flag false, its routes fall through to the 404 page and every
 * link, badge, button and section that points at it is hidden. Turn a flag on to bring the
 * feature back everywhere.
 */
export const FEATURES = {
  /** AI Try-On Studio, the 360° view, saved looks and "Try it on" entry points. */
  aiTryOn: false,
  /** Scripted AI Stylist page, home teaser and bag suggestion. */
  stylist: false,
} as const
