// Prices stay numbers in state and calculations; format them only for display.

/** Rounds to whole cents. */
export const roundToCents = (amount: number): number => Math.round(amount * 100) / 100

/** "12.50" for display (no currency sign). */
export const formatPrice = (amount: number): string => roundToCents(amount).toFixed(2)

export interface OrderPrices {
  itemsPrice: number
  shippingPrice: number
  taxPrice: number
  totalPrice: number
}

/** Order totals: shipping is 100 over 5000 and 50 otherwise; tax is 5% of the items. */
export function computeOrderPrices(
  items: ReadonlyArray<{ price: number; qty: number }>
): OrderPrices {
  const itemsPrice = roundToCents(items.reduce((acc, item) => acc + item.price * item.qty, 0))
  const shippingPrice = itemsPrice > 5000 ? 100 : 50
  // toFixed then Number, as before, so the tax rounds exactly as it always has
  const taxPrice = Number((0.05 * itemsPrice).toFixed(2))
  const totalPrice = roundToCents(itemsPrice + shippingPrice + taxPrice)
  return { itemsPrice, shippingPrice, taxPrice, totalPrice }
}
