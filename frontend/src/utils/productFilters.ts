import type { ProductListQuery, ProductSort } from '../types'

/** The sort orders the API accepts, with the label the shop shows for each */
export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
  { value: 'rating', label: 'Top rated' },
]

const isSort = (value: string): value is ProductSort =>
  SORT_OPTIONS.some((option) => option.value === value)

/** A number from the URL, or undefined when it is missing or not a usable number */
function readNumber(params: URLSearchParams, name: string, min: number, max = Infinity) {
  const text = params.get(name)?.trim()
  if (!text) return undefined
  const value = Number(text)
  return Number.isFinite(value) && value >= min && value <= max ? value : undefined
}

/**
 * Reads the product list query from the page URL. Values the API would reject are dropped, so a
 * hand-edited URL shows the unfiltered list rather than an error.
 */
export function parseFilters(params: URLSearchParams): ProductListQuery {
  const query: ProductListQuery = {}
  const keyword = params.get('keyword')?.trim()
  if (keyword) query.keyword = keyword

  const category = params.getAll('category').filter(Boolean)
  if (category.length) query.category = category
  const brand = params.getAll('brand').filter(Boolean)
  if (brand.length) query.brand = brand

  let minPrice = readNumber(params, 'minPrice', 0)
  let maxPrice = readNumber(params, 'maxPrice', 0)
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    minPrice = maxPrice = undefined
  }
  if (minPrice !== undefined) query.minPrice = minPrice
  if (maxPrice !== undefined) query.maxPrice = maxPrice
  const rating = readNumber(params, 'rating', 1, 5)
  if (rating !== undefined) query.rating = rating

  if (params.get('inStock') === 'true') query.inStock = true
  const sort = params.get('sort')
  if (sort && isSort(sort)) query.sort = sort

  const page = readNumber(params, 'page', 1)
  if (page !== undefined && Number.isInteger(page) && page > 1) query.page = page
  return query
}

/** The query string for a product list query, used for both the page URL and the API call */
export function toSearchParams(query: ProductListQuery): URLSearchParams {
  const params = new URLSearchParams()
  if (query.keyword) params.set('keyword', query.keyword)
  query.category?.forEach((value) => {
    params.append('category', value)
  })
  query.brand?.forEach((value) => {
    params.append('brand', value)
  })
  if (query.minPrice !== undefined) params.set('minPrice', String(query.minPrice))
  if (query.maxPrice !== undefined) params.set('maxPrice', String(query.maxPrice))
  if (query.rating !== undefined) params.set('rating', String(query.rating))
  if (query.inStock) params.set('inStock', 'true')
  if (query.sort) params.set('sort', query.sort)
  if (query.page !== undefined && query.page > 1) params.set('page', String(query.page))
  return params
}

/** How many filters are applied (not counting the keyword, sort or page) */
export const countActiveFilters = (query: ProductListQuery): number =>
  (query.category?.length ?? 0) +
  (query.brand?.length ?? 0) +
  (query.minPrice !== undefined || query.maxPrice !== undefined ? 1 : 0) +
  (query.rating !== undefined ? 1 : 0) +
  (query.inStock ? 1 : 0)
