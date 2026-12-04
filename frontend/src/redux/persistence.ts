// State saved in localStorage between visits, read once when the store is created.
import type { CartItem, ShippingAddress, UserInfo } from '../types'

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    // A corrupt entry shouldn't stop the app from starting
    return fallback
  }
}

export const loadPersistedState = () => ({
  cart: {
    cartItems: read<CartItem[]>('cartItems', []),
    shippingAddress: read<ShippingAddress>('shippingAddress', {}),
    // Saved by the payment step; reloading the place-order page used to lose it
    paymentMethod: read<string>('paymentMethod', ''),
  },
  userSignin: { userInfo: read<UserInfo | null>('userInfo', null) },
})
