import { createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

import { signedOut } from '../sessionActions'

const initialState = { cartItems: [], shippingAddress: {}, paymentMethod: '' }

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    cartItemAdded(state, action) {
      const item = action.payload
      const index = state.cartItems.findIndex((x) => x.product === item.product)
      if (index === -1) {
        state.cartItems.push(item)
      } else {
        state.cartItems[index] = item
      }
    },
    cartItemRemoved(state, action) {
      state.cartItems = state.cartItems.filter((x) => x.product !== action.payload)
    },
    shippingAddressSaved(state, action) {
      state.shippingAddress = action.payload
    },
    paymentMethodSaved(state, action) {
      state.paymentMethod = action.payload
    },
  },
  extraReducers: (builder) => {
    builder.addCase(signedOut, () => initialState)
  },
})

export const { cartItemAdded, cartItemRemoved, shippingAddressSaved, paymentMethodSaved } =
  cartSlice.actions

export default cartSlice.reducer

// ---------- Thunks (they also persist the cart to localStorage) ----------

export const addToCart = (id, qty) => async (dispatch, getState) => {
  let data
  try {
    ;({ data } = await axios.get(`/api/products/${id}`))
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

export const removeFromCart = (id) => (dispatch, getState) => {
  dispatch(cartItemRemoved(id))
  localStorage.setItem('cartItems', JSON.stringify(getState().cart.cartItems))
}

export const saveShippingAddress = (data) => (dispatch) => {
  dispatch(shippingAddressSaved(data))
  localStorage.setItem('shippingAddress', JSON.stringify(data))
}

export const savePaymentMethod = (data) => (dispatch) => {
  dispatch(paymentMethodSaved(data))
  localStorage.setItem('paymentMethod', JSON.stringify(data))
}
