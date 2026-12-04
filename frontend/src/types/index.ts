// Types used across the frontend. API shapes come from the backend (backend/types/api.ts),
// so the client and the server can't drift apart.
import type { OrderDTO, ShippingAddressDTO } from '@api'

export type {
  CreateOrderBody,
  MessageResponse,
  OrderDTO,
  OrderItemDTO,
  OrderWithUser,
  PaymentResultDTO,
  PayOrderBody,
  ProductDTO,
  FilterOptionCount,
  ProductFilterOptions,
  ProductListQuery,
  ProductListResponse,
  ProductSort,
  ReviewBody,
  ReviewDTO,
  ShippingAddressDTO,
  UpdateProductBody,
  UpdateProfileBody,
  UpdateUserBody,
  UserInfo,
  UserProfile,
} from '@api'

/** A product in the cart. `product` is the product id. */
export interface CartItem {
  product: string
  name: string
  image: string
  price: number
  countInStock: number
  qty: number
}

/** The cart holds a partial address until the shipping form is submitted. */
export type ShippingAddress = Partial<ShippingAddressDTO>

/** The admin order list populates only the user's name; the user may have been deleted. */
export type OrderWithUserName = OrderDTO<{ _id: string; name: string } | null>

/** The fields every request slice can hold. Fields are optional: each request replaces them. */
export interface RequestStatus {
  loading?: boolean
  error?: string
  success?: boolean
}
