import type { ShippingAddress, ShippingAddressDTO } from '../types'

/** True once every field of the shipping form has been filled in. */
export const isCompleteAddress = (address: ShippingAddress): address is ShippingAddressDTO =>
  Boolean(address.address && address.city && address.postalCode && address.country)
