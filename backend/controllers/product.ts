import asyncHandler from 'express-async-handler'

import { getAuthUser } from '../middleware/auth.js'
import Product, { type IReview } from '../models/product.js'
import type {
  MessageResponse,
  ProductFilterOptions,
  ProductListResponse,
  ReviewBody,
  UpdateProductBody,
} from '../types/api.js'
import { buildFilter, PAGE_SIZE, parseProductQuery } from '../utils/productQuery.js'

type IdParams = { id: string }

// @desc fetch products, filtered, sorted and paginated (see ProductListQuery)
// @route GET /api/products
// @access public
const getProducts = asyncHandler(async (req, res) => {
  const { filter, sort, page } = parseProductQuery(req.query)

  const [count, products] = await Promise.all([
    Product.countDocuments(filter),
    Product.find(filter)
      .sort(sort)
      .limit(PAGE_SIZE)
      .skip(PAGE_SIZE * (page - 1)),
  ])
  const body: Omit<ProductListResponse, 'products'> = {
    page,
    pages: Math.ceil(count / PAGE_SIZE),
    count,
  }
  res.json({ products, ...body })
})

// The minimum ratings the rating filter offers
const RATING_CHOICES = [4, 3, 2]

/** Every value of `names` with its count (0 when none match), sorted by name */
const withCounts = (names: string[], counts: { _id: string; count: number }[]) => {
  const byValue = new Map(counts.map(({ _id, count }) => [_id, count]))
  return names
    .sort((a, b) => a.localeCompare(b))
    .map((value) => ({ value, count: byValue.get(value) ?? 0 }))
}

// @desc the filter options, each with the number of products choosing it would show
// @route GET /api/products/filters
// @access public
const getProductFilters = asyncHandler<IdParams, ProductFilterOptions>(async (req, res) => {
  const { query } = parseProductQuery(req.query)

  const countBy = (field: 'category' | 'brand') =>
    Product.aggregate<{ _id: string; count: number }>([
      { $match: buildFilter(query, field) },
      { $group: { _id: `$${field}`, count: { $sum: 1 } } },
    ])
  const ratingTotals = Object.fromEntries(
    RATING_CHOICES.map((rating) => [
      `atLeast${String(rating)}`,
      { $sum: { $cond: [{ $gte: ['$rating', rating] }, 1, 0] } },
    ])
  )

  const [categories, brands, categoryCounts, brandCounts, [ratingCounts], inStock, [bounds]] =
    await Promise.all([
      Product.distinct('category'),
      Product.distinct('brand'),
      countBy('category'),
      countBy('brand'),
      Product.aggregate<Record<string, number>>([
        { $match: buildFilter(query, 'rating') },
        { $group: { _id: null, total: { $sum: 1 }, ...ratingTotals } },
      ]),
      Product.countDocuments({ ...buildFilter(query, 'inStock'), countInStock: { $gt: 0 } }),
      Product.aggregate<{ min: number; max: number }>([
        { $group: { _id: null, min: { $min: '$price' }, max: { $max: '$price' } } },
      ]),
    ])

  res.json({
    categories: withCounts(categories, categoryCounts),
    brands: withCounts(brands, brandCounts),
    ratings: RATING_CHOICES.map((rating) => ({
      value: rating,
      count: ratingCounts?.[`atLeast${String(rating)}`] ?? 0,
    })),
    anyRating: ratingCounts?.total ?? 0,
    inStock,
    price: { min: bounds?.min ?? 0, max: bounds?.max ?? 0 },
  })
})

// @desc fetch single product by id
// @route GET /api/products/:id
// @access public
const getProductById = asyncHandler<IdParams>(async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) {
    res.status(404)
    throw new Error('Product not found.')
  }

  res.json(product)
})

// @desc Delete a product
// @route DELETE /api/products/:id
// @access Private/Admin
const deleteProduct = asyncHandler<IdParams, MessageResponse>(async (req, res) => {
  const product = await Product.findById(req.params.id)

  if (!product) {
    res.status(404)
    throw new Error('Product not found.')
  }
  await product.deleteOne()
  res.json({ message: 'Product removed' })
})

// @desc Create a product
// @route POST /api/products
// @access Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const product = new Product({
    name: 'Sample name',
    price: 0,
    user: getAuthUser(req, res)._id,
    image: '/images/sample.jpg',
    brand: 'Sample brand',
    category: 'Sample catgeory',
    countInStock: 0,
    numReviews: 0,
    description: 'Sample description',
  })

  const createdProduct = await product.save()
  res.status(201).json(createdProduct)
})

// @desc Update a product
// @route PUT /api/products/:id
// @access Private/Admin
const updateProduct = asyncHandler<IdParams, unknown, UpdateProductBody>(async (req, res) => {
  const { name, price, description, image, brand, category, countInStock } = req.body

  const product = await Product.findById(req.params.id)

  if (!product) {
    res.status(404)
    throw new Error('Product not found')
  }
  product.name = name
  product.price = price
  product.description = description
  product.image = image
  product.brand = brand
  product.category = category
  product.countInStock = countInStock

  const updatedProduct = await product.save()
  res.json(updatedProduct)
})

// @desc Create new review
// @route POST /api/products/:id/reviews
// @access Private
const createProductReview = asyncHandler<IdParams, MessageResponse, ReviewBody>(
  async (req, res) => {
    const user = getAuthUser(req, res)
    const { rating, comment } = req.body

    const product = await Product.findById(req.params.id)

    if (!product) {
      res.status(404)
      throw new Error('Product not found')
    }
    const reviewed = product.reviews.find((review) => review.user.equals(user._id))

    if (reviewed) {
      res.status(400)
      throw new Error('Product already reviewed')
    }

    const review: IReview = {
      name: user.name,
      rating: Number(rating),
      comment,
      user: user._id,
    }

    product.reviews.push(review)
    product.numReviews = product.reviews.length
    product.rating =
      product.reviews.reduce((acc, curItem) => curItem.rating + acc, 0) / product.reviews.length
    await product.save()
    res.status(201).json({ message: 'Review added' })
  }
)

// @desc Get top rated products
// @route GET /api/products/top
// @access Public
const getTopProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({}).sort('-rating').limit(3)
  res.json(products)
})

export {
  createProduct,
  createProductReview,
  deleteProduct,
  getProducts,
  getProductById,
  getProductFilters,
  getTopProducts,
  updateProduct,
}
