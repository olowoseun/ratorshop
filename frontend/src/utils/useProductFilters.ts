import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import type { ProductListQuery } from '../types'
import { countActiveFilters, parseFilters, toSearchParams } from './productFilters'

/**
 * The home page's product list query, kept in the URL so it can be shared, bookmarked and
 * navigated with Back and Forward.
 */
export function useProductFilters() {
  const [params, setParams] = useSearchParams()
  const filters = useMemo(() => parseFilters(params), [params])

  /** Applies a change; anything but a page change goes back to page 1 */
  const setFilters = useCallback(
    (patch: Partial<ProductListQuery>) => {
      const next: ProductListQuery = { ...filters, ...patch }
      if (!('page' in patch)) next.page = undefined
      setParams(toSearchParams(next))
    },
    [filters, setParams]
  )

  /** Removes every filter, keeping the search keyword and sort order */
  const clearFilters = useCallback(() => {
    setParams(toSearchParams({ keyword: filters.keyword, sort: filters.sort }))
  }, [filters.keyword, filters.sort, setParams])

  return { filters, setFilters, clearFilters, activeFilterCount: countActiveFilters(filters) }
}
