import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'

import type { CartItem, ProductDTO, ShippingAddress, ShippingAddressDTO } from '../../types'
import { signedOut } from '../sessionActions'
import type { AppThunk } from '../store'

export interface CartState {
  cartItems: CartItem[]
  shippingAddress: ShippingAddress
  paymentMethod: string
}

const initialState: CartState = { cartItems: [], shippingAddress: {}, paymentMethod: '' }

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    cartItemAdded(state, action: PayloadAction<CartItem>) {
      const item = action.payload
      const index = state.cartItems.findIndex((x) => x.product === item.product)
      if (index === -1) {
        state.cartItems.push(item)
      } else {
        state.cartItems[index] = item
      }
    },
    cartItemRemoved(state, action: PayloadAction<string>) {
      state.cartItems = state.cartItems.filter((x) => x.product !== action.payload)
    },
    shippingAddressSaved(state, action: PayloadAction<ShippingAddressDTO>) {
      state.shippingAddress = action.payload
    },
    paymentMethodSaved(state, action: PayloadAction<string>) {
      state.paymentMethod = action.payload
    },
    // The address and payment method are kept for the next checkout
    cartCleared(state) {
      state.cartItems = []
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialState)
  },
})

export const {
  cartItemAdded,
  cartItemRemoved,
  shippingAddressSaved,
  paymentMethodSaved,
  cartCleared,
} = cartSlice.actions

export default cartSlice.reducer

// ---------- Thunks (they also persist the cart to localStorage) ----------

export const addToCart =
  (id: string, qty: number): AppThunk<Promise<void>> =>
  async (dispatch, getState) => {
    let data: ProductDTO
    try {
      ;({ data } = await axios.get<ProductDTO>(`/api/products/${id}`))
    } catch {
      // The product couldn't be loaded; leave the cart unchanged
      return
    }

    dispatch(
      cartItemAdded({
        product: data._id,
        name: data.name,
        image: data.image,
        price: data.price,
        countInStock: data.countInStock,
        qty,
      })
    )
    localStorage.setItem('cartItems', JSON.stringify(getState().cart.cartItems))
  }

export const removeFromCart =
  (id: string): AppThunk =>
  (dispatch, getState) => {
    dispatch(cartItemRemoved(id))
    localStorage.setItem('cartItems', JSON.stringify(getState().cart.cartItems))
  }

/** Empties the cart once its items have been ordered */
export const clearCart = (): AppThunk => (dispatch) => {
  dispatch(cartCleared())
  localStorage.removeItem('cartItems')
}

export const saveShippingAddress =
  (data: ShippingAddressDTO): AppThunk =>
  (dispatch) => {
    dispatch(shippingAddressSaved(data))
    localStorage.setItem('shippingAddress', JSON.stringify(data))
  }

export const savePaymentMethod =
  (data: string): AppThunk =>
  (dispatch) => {
    dispatch(paymentMethodSaved(data))
    localStorage.setItem('paymentMethod', JSON.stringify(data))
  }
