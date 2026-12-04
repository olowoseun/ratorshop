import type { QueryFilter, SortOrder } from 'mongoose'

import type { IProduct } from '../models/product.js'
import type { ProductListQuery, ProductSort } from '../types/api.js'

export const PAGE_SIZE = 10

const SORTS: Record<ProductSort, Record<string, SortOrder>> = {
  // _id grows with creation time, so it orders products created in the same millisecond
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
}

const isSort = (value: string): value is ProductSort => Object.hasOwn(SORTS, value)

/** A product list query the client got wrong: the error handler answers 400. */
export class ProductQueryError extends Error {
  readonly status = 400
}

/**
 * Adds _id as the last sort key unless the order already has one, so products that tie never
 * appear on two pages or on none. With no sort, this is insertion order.
 */
const withTieBreaker = (order: Record<string, SortOrder>): Record<string, SortOrder> =>
  '_id' in order ? order : { ...order, _id: 1 }

export const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export interface ParsedProductQuery {
  query: ProductListQuery
  filter: QueryFilter<IProduct>
  sort: Record<string, SortOrder>
  page: number
}

/** Query values as Express parses them: a string, repeated values, or nested objects. */
type RawQuery = Record<string, unknown>

/** All non-empty string values of a parameter (`?brand=A&brand=B` gives both). */
function strings(raw: RawQuery, name: string): string[] {
  const value = raw[name]
  if (value === undefined) return []
  const values = Array.isArray(value) ? (value as unknown[]) : [value]
  if (!values.every((v): v is string => typeof v === 'string')) {
    throw new ProductQueryError(`${name} must be text`)
  }
  return values.map((v) => v.trim()).filter(Boolean)
}

/** The last value of a single-valued parameter, or undefined when absent or empty. */
function single(raw: RawQuery, name: string): string | undefined {
  return strings(raw, name).at(-1)
}

function number(
  raw: RawQuery,
  name: string,
  { min, max, integer = false }: { min: number; max?: number; integer?: boolean }
): number | undefined {
  const text = single(raw, name)
  if (text === undefined) return undefined
  const value = Number(text)
  const valid =
    Number.isFinite(value) &&
    value >= min &&
    (max === undefined || value <= max) &&
    (!integer || Number.isInteger(value))
  if (!valid) {
    const range = max === undefined ? `${String(min)} or more` : `${String(min)} to ${String(max)}`
    throw new ProductQueryError(
      `${name} must be ${integer ? 'a whole number' : 'a number'}, ${range}`
    )
  }
  return value
}

/** The filters whose options show counts; each count ignores that filter's own selection */
export type CountedFilter = 'category' | 'brand' | 'rating' | 'inStock'

/**
 * The MongoDB filter for a parsed query. `except` leaves one filter out, for counting that
 * filter's options: ticking another brand adds to the brands already ticked, so the brand counts
 * must not be narrowed by them.
 */
export function buildFilter(
  query: ProductListQuery,
  except?: CountedFilter
): QueryFilter<IProduct> {
  const filter: QueryFilter<IProduct> = {}
  // Escape regex metacharacters so the keyword matches literally (and can't build a costly pattern)
  if (query.keyword) filter.name = { $regex: escapeRegex(query.keyword), $options: 'i' }
  if (query.category && except !== 'category') filter.category = { $in: query.category }
  if (query.brand && except !== 'brand') filter.brand = { $in: query.brand }
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    filter.price = {
      ...(query.minPrice !== undefined && { $gte: query.minPrice }),
      ...(query.maxPrice !== undefined && { $lte: query.maxPrice }),
    }
  }
  if (query.rating !== undefined && except !== 'rating') filter.rating = { $gte: query.rating }
  if (query.inStock && except !== 'inStock') filter.countInStock = { $gt: 0 }
  return filter
}

/**
 * Turns the query string of GET /api/products into a MongoDB filter, sort and page.
 * Throws ProductQueryError (400) for invalid values.
 */
export function parseProductQuery(raw: RawQuery): ParsedProductQuery {
  const query: ProductListQuery = {}

  const keyword = single(raw, 'keyword')
  if (keyword) query.keyword = keyword

  const category = strings(raw, 'category')
  if (category.length) query.category = category
  const brand = strings(raw, 'brand')
  if (brand.length) query.brand = brand

  const minPrice = number(raw, 'minPrice', { min: 0 })
  const maxPrice = number(raw, 'maxPrice', { min: 0 })
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw new ProductQueryError('minPrice must not be more than maxPrice')
  }
  if (minPrice !== undefined) query.minPrice = minPrice
  if (maxPrice !== undefined) query.maxPrice = maxPrice
  const rating = number(raw, 'rating', { min: 1, max: 5 })
  if (rating !== undefined) query.rating = rating

  const inStock = single(raw, 'inStock')
  if (inStock !== undefined && inStock !== 'true' && inStock !== 'false') {
    throw new ProductQueryError('inStock must be true or false')
  }
  if (inStock === 'true') query.inStock = true

  const sort = single(raw, 'sort')
  if (sort !== undefined) {
    if (!isSort(sort)) {
      throw new ProductQueryError(`sort must be one of: ${Object.keys(SORTS).join(', ')}`)
    }
    query.sort = sort
  }

  // `pageNumber` is the older name, still used by the admin product list
  const page =
    number(raw, 'page', { min: 1, integer: true }) ??
    number(raw, 'pageNumber', { min: 1, integer: true })
  if (page !== undefined) query.page = page

  return {
    query,
    filter: buildFilter(query),
    sort: withTieBreaker(query.sort ? SORTS[query.sort] : {}),
    page: query.page ?? 1,
  }
}
