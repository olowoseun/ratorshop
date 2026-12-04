// JSON shapes exchanged between the frontend and the API.
// ObjectIds and dates arrive as strings once serialised. The frontend reuses these types (Phase 5).

// ---------- Users ----------

export interface UserProfile {
  _id: string
  name: string
  email: string
  isAdmin: boolean
}

/** Returned by sign-in, registration and profile updates. */
export interface UserInfo extends UserProfile {
  token: string
}

export interface SignInBody {
  email: string
  password: string
}

export interface RegisterBody {
  name: string
  email: string
  password: string
}

export interface UpdateProfileBody {
  name?: string
  email?: string
  password?: string
}

export interface UpdateUserBody {
  name?: string
  email?: string
  isAdmin?: boolean
}

// ---------- Products ----------

export interface ReviewDTO {
  _id: string
  name: string
  rating: number
  comment: string
  user: string
  createdAt: string
  updatedAt: string
}

export interface ProductDTO {
  _id: string
  user: string
  name: string
  image: string
  brand: string
  category: string
  description: string
  reviews: ReviewDTO[]
  rating: number
  numReviews: number
  price: number
  countInStock: number
  createdAt: string
  updatedAt: string
}

export interface ProductListResponse {
  products: ProductDTO[]
  page: number
  pages: number
  /** Products matching the query, across all pages */
  count: number
}

/** Sort orders for the product list. Without one, products come in the order they were added. */
export type ProductSort = 'newest' | 'price_asc' | 'price_desc' | 'rating'

/**
 * GET /api/products query parameters. The shop's home page URL uses the same names, so a page
 * URL's query string is also its API query.
 */
export interface ProductListQuery {
  /** Name contains, case-insensitive */
  keyword?: string
  /** Any of these categories (repeat the parameter: ?category=A&category=B) */
  category?: string[]
  /** Any of these brands (repeat the parameter) */
  brand?: string[]
  minPrice?: number
  maxPrice?: number
  /** Average rating at least this (1 to 5) */
  rating?: number
  /** Only products with stock */
  inStock?: boolean
  sort?: ProductSort
  page?: number
}

/** A filter option and how many products choosing it would show */
export interface FilterOptionCount<T = string> {
  value: T
  count: number
}

/**
 * GET /api/products/filters: the filter options, with counts for the products matching the
 * query's other filters. Takes the same query parameters as GET /api/products.
 */
export interface ProductFilterOptions {
  /** Every category in the catalogue, sorted by name */
  categories: FilterOptionCount[]
  /** Every brand in the catalogue, sorted by name */
  brands: FilterOptionCount[]
  /** Minimum ratings to offer (4, 3 and 2 stars and up) */
  ratings: FilterOptionCount<number>[]
  /** Products of any rating */
  anyRating: number
  /** Products in stock */
  inStock: number
  /** The price range of the whole catalogue */
  price: { min: number; max: number }
}

export interface UpdateProductBody {
  name: string
  price: number
  description: string
  image: string
  brand: string
  category: string
  countInStock: number
}

export interface ReviewBody {
  rating: number | string
  comment: string
}

// ---------- Orders ----------

export interface OrderItemDTO {
  name: string
  qty: number
  image: string
  price: number
  product: string
}

export interface ShippingAddressDTO {
  address: string
  city: string
  postalCode: string
  country: string
}

export interface PaymentResultDTO {
  id?: string
  status?: string
  update_time?: string
  email_address?: string
}

/** `user` is an id, or the populated user on the order details and admin list endpoints. */
export interface OrderDTO<TUser = string> {
  _id: string
  user: TUser
  orderItems: OrderItemDTO[]
  shippingAddress: ShippingAddressDTO
  paymentMethod: string
  paymentResult?: PaymentResultDTO
  itemsPrice: number
  taxPrice: number
  shippingPrice: number
  totalPrice: number
  isPaid: boolean
  paidAt?: string
  isDelivered: boolean
  deliveredAt?: string
  createdAt: string
  updatedAt: string
}

export type OrderWithUser = OrderDTO<{ _id: string; name: string; email: string }>

/** Prices may be sent as strings (the cart formats them with toFixed); Mongoose casts them. */
export interface CreateOrderBody {
  orderItems: OrderItemDTO[]
  shippingAddress: ShippingAddressDTO
  paymentMethod: string
  itemsPrice: number | string
  taxPrice: number | string
  shippingPrice: number | string
  totalPrice: number | string
}

/** The PayPal capture result the client forwards. */
export interface PayOrderBody {
  id?: string
  status?: string
  update_time?: string
  payer?: { email_address?: string }
}

// ---------- Common ----------

export interface MessageResponse {
  message: string
}

export interface ErrorResponse {
  message: string
  stack: string | null
}
