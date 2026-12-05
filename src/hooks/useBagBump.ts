import { useState, useSyncExternalStore } from 'react'
import { getBagLandings, isFlyingToBag, subscribeBagLandings } from '@/lib/flight'

/**
 * A counter for the header bag badge's `bump`: it goes up when an image lands in the bag
 * (Add to bag flight), or when the count grows with nothing in the air (e.g. the cart stepper).
 * The count itself updates at once; only the bump waits for the landing.
 */
export function useBagBump(count: number): number {
  const landed = useSyncExternalStore(subscribeBagLandings, getBagLandings, () => 0)
  const [state, setState] = useState({ count, landed, bumps: 0 })
  if (state.count !== count || state.landed !== landed) {
    const grewWithoutFlight = count > state.count && !isFlyingToBag()
    setState({
      count,
      landed,
      bumps: state.bumps + (landed !== state.landed || grewWithoutFlight ? 1 : 0),
    })
  }
  return state.bumps
}
