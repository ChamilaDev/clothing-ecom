import { useState, type RefObject } from 'react'
import type { Colour, Product, Size } from '@/data'
import { findGalleryImage, flyToBag } from '@/lib/flight'
import { scrollToElement } from '@/lib/smoothScroll'
import { useStore } from '@/store'

export const PICK_SIZE_MESSAGE = 'Pick a size first, and we’ll add it to your bag.'

/**
 * Size choice and Add to bag for the product page, shared by the info column and the mobile
 * sticky bar. Without a size, adding shows a friendly message, scrolls to the sizes and focuses
 * the first available one (inside `sizeRef`, the size fieldset). Remount (key by product) to reset.
 * On success a copy of the gallery photo flies into the bag icon (lib/flight; from the clicked
 * button when the photo is off screen; nothing with reduced motion).
 */
export function useBuyBox(
  product: Product,
  colour: Colour,
  sizeRef: RefObject<HTMLFieldSetElement | null>,
  /** Preselect this size if it is in stock (e.g. the try-on model's usual size). */
  initialSize?: Size,
) {
  const available = product.sizes.filter((s) => !product.soldOutSizes?.includes(s))
  const [size, setSizeState] = useState<Size | null>(() => {
    if (initialSize && available.includes(initialSize)) return initialSize
    return available.length === 1 ? (available[0] ?? null) : null
  })
  const [error, setError] = useState<string>()
  const [added, setAdded] = useState<string | null>(null)
  const addToBag = useStore((state) => state.addToBag)

  const setSize = (next: Size) => {
    setSizeState(next)
    setError(undefined)
  }

  /** Pass the click event (or nothing): its button is where the flight starts if needed. */
  const add = (event?: { currentTarget: Element }) => {
    if (!size) {
      setAdded(null)
      setError(PICK_SIZE_MESSAGE)
      const fieldset = sizeRef.current
      if (fieldset) {
        // Glides with Lenis; jumps with reduced motion (no Lenis then).
        scrollToElement(fieldset, { block: 'center' })
        fieldset
          .querySelector<HTMLInputElement>('input:not(:disabled)')
          ?.focus({ preventScroll: true })
      }
      return
    }
    flyToBag(findGalleryImage(), event?.currentTarget)
    addToBag({ productId: product.id, colour: colour.slug, size })
    setAdded(`Size ${size} · ${colour.name}`)
  }

  return { size, setSize, error, added, add }
}

export type BuyBox = ReturnType<typeof useBuyBox>
