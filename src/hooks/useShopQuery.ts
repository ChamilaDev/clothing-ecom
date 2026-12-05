import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router'
import {
  PAGE_SIZE,
  parseShopQuery,
  toSearchParams,
  type ShopQuery,
  type ShopUpdate,
} from '@/lib/shopParams'

type UpdateOptions = {
  /** Keep the "Load more" count. Off by default: any filter change starts from the first page. */
  keepShow?: boolean
}

/**
 * Shop state backed by the URL. Updates replace the current history entry (Back leaves the
 * page instead of undoing each click) and keep the scroll position.
 *
 * Router updates render in a transition, so `query` from the last render can be stale when
 * clicks come quickly (size, then colour, before React re-renders). Each update therefore
 * builds on the latest state: an update still on its way to the URL, or else the URL itself.
 */
export function useShopQuery() {
  const [searchParams, setSearchParams] = useSearchParams()
  const query = useMemo(() => parseShopQuery(searchParams), [searchParams])
  /**
   * The last update, plus every URL (path + query) in its chain of quick updates. While the
   * address bar shows one of those, the update is still landing and is the latest state; any
   * other URL (a link, Back) means the URL itself is the truth again.
   */
  const pending = useRef<{ chain: Set<string>; next: ShopQuery } | null>(null)

  // Once the page has rendered the last update, there is nothing in flight any more.
  useEffect(() => {
    const last = pending.current
    if (last && toSearchParams(last.next).toString() === toSearchParams(query).toString()) {
      pending.current = null
    }
  }, [query])

  const update = useCallback(
    (change: ShopUpdate, { keepShow = false }: UpdateOptions = {}) => {
      const { pathname, search } = window.location
      const here = pathname + search
      const inFlight = pending.current?.chain.has(here) ? pending.current : null
      const latest = inFlight?.next ?? parseShopQuery(new URLSearchParams(search))

      const patch = typeof change === 'function' ? change(latest) : change
      const next: ShopQuery = { ...latest, ...patch }
      if (!keepShow && patch.show === undefined) next.show = PAGE_SIZE
      const params = toSearchParams(next)
      const target = params.size ? `${pathname}?${params}` : pathname

      const chain = inFlight?.chain ?? new Set<string>()
      chain.add(here).add(target)
      pending.current = { chain, next }
      setSearchParams(params, { replace: true, preventScrollReset: true })
    },
    [setSearchParams],
  )

  return [query, update] as const
}
