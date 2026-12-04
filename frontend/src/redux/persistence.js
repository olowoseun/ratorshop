// State saved in localStorage between visits, read once when the store is created.

const read = (key, fallback) => {
  const raw = localStorage.getItem(key)
  if (!raw) return fallback
  try {
    return JSON.parse(raw)
  } catch {
    // A corrupt entry shouldn't stop the app from starting
    return fallback
  }
}

export const loadPersistedState = () => ({
  cart: {
    cartItems: read('cartItems', []),
    shippingAddress: read('shippingAddress', {}),
  },
  userSignin: { userInfo: read('userInfo', null) },
})
