import { describe, expect, it } from 'vitest'

import { buildFilter, ProductQueryError, parseProductQuery } from '../utils/productQuery.js'

describe('parseProductQuery', () => {
  it('defaults to every product, insertion order, page 1', () => {
    expect(parseProductQuery({})).toEqual({ query: {}, filter: {}, sort: { _id: 1 }, page: 1 })
  })

  it('builds a filter from every parameter', () => {
    const parsed = parseProductQuery({
      keyword: 'pro',
      category: ['Books', 'Sports'],
      brand: 'Apple',
      minPrice: '10',
      maxPrice: '99.5',
      rating: '4',
      inStock: 'true',
      sort: 'price_desc',
      page: '2',
    })
    expect(parsed.filter).toEqual({
      name: { $regex: 'pro', $options: 'i' },
      category: { $in: ['Books', 'Sports'] },
      brand: { $in: ['Apple'] },
      price: { $gte: 10, $lte: 99.5 },
      rating: { $gte: 4 },
      countInStock: { $gt: 0 },
    })
    expect(parsed.sort).toEqual({ price: -1, _id: 1 })
    expect(parsed.page).toBe(2)
  })

  it('breaks newest ties by newest id', () => {
    expect(parseProductQuery({ sort: 'newest' }).sort).toEqual({ createdAt: -1, _id: -1 })
  })

  it('escapes regex characters in the keyword', () => {
    expect(parseProductQuery({ keyword: 'a.*(' }).filter.name).toEqual({
      $regex: 'a\\.\\*\\(',
      $options: 'i',
    })
  })

  it('ignores empty values and inStock=false', () => {
    expect(parseProductQuery({ keyword: ' ', brand: ['', ' '], inStock: 'false' })).toEqual({
      query: {},
      filter: {},
      sort: { _id: 1 },
      page: 1,
    })
  })

  it('accepts a single price bound and the older pageNumber name', () => {
    const parsed = parseProductQuery({ maxPrice: '50', pageNumber: '3' })
    expect(parsed.filter.price).toEqual({ $lte: 50 })
    expect(parsed.page).toBe(3)
  })

  it.each([
    [{ minPrice: 'cheap' }, 'minPrice must be a number, 0 or more'],
    [{ maxPrice: '-1' }, 'maxPrice must be a number, 0 or more'],
    [{ minPrice: '50', maxPrice: '10' }, 'minPrice must not be more than maxPrice'],
    [{ rating: '6' }, 'rating must be a number, 1 to 5'],
    [{ inStock: 'yes' }, 'inStock must be true or false'],
    [{ sort: 'name' }, 'sort must be one of: newest, price_asc, price_desc, rating'],
    [{ page: '1.5' }, 'page must be a whole number, 1 or more'],
    [{ page: '0' }, 'page must be a whole number, 1 or more'],
    [{ brand: { $ne: 'x' } }, 'brand must be text'],
  ])('rejects %o', (raw, message) => {
    expect(() => parseProductQuery(raw)).toThrow(new ProductQueryError(message))
  })

  it('leaves one filter out of buildFilter, for counting its options', () => {
    const { query } = parseProductQuery({
      keyword: 'pro',
      category: 'Books',
      brand: 'Sony',
      rating: '4',
      inStock: 'true',
    })
    expect(Object.keys(buildFilter(query, 'brand'))).toEqual([
      'name',
      'category',
      'rating',
      'countInStock',
    ])
    expect(buildFilter(query, 'inStock')).not.toHaveProperty('countInStock')
    expect(buildFilter(query, 'rating')).not.toHaveProperty('rating')
    expect(buildFilter(query, 'category')).not.toHaveProperty('category')
  })
})
