// One slice per piece of order state, each keeping the shape of the reducer it replaced.
import { createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

import { apiThunk, authConfig, failed } from '../apiHelpers'
import { signedOut } from '../sessionActions'

// ---------- Thunks ----------

export const createOrder = apiThunk(
  'createOrder/create',
  async (order, { getState }) =>
    (await axios.post('/api/orders', order, authConfig(getState, { json: true }))).data
)

export const getOrderDetails = apiThunk(
  'orderDetails/load',
  async (id, { getState }) => (await axios.get(`/api/orders/${id}`, authConfig(getState))).data
)

export const payOrder = apiThunk(
  'orderPay/pay',
  async ({ orderId, paymentResult }, { getState }) =>
    (
      await axios.put(
        `/api/orders/${orderId}/pay`,
        paymentResult,
        authConfig(getState, { json: true })
      )
    ).data
)

export const deliverOrder = apiThunk(
  'orderDeliver/deliver',
  async (order, { getState }) =>
    (await axios.put(`/api/orders/${order._id}/deliver`, {}, authConfig(getState))).data
)

export const listMyOrders = apiThunk(
  'myOrderList/load',
  async (_, { getState }) => (await axios.get('/api/orders/myorders', authConfig(getState))).data
)

export const listOrders = apiThunk(
  'orderList/load',
  async (_, { getState }) => (await axios.get('/api/orders', authConfig(getState))).data
)

// ---------- Slices ----------

const createOrderSlice = createSlice({
  name: 'createOrder',
  initialState: {},
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, () => ({ loading: true }))
      .addCase(createOrder.fulfilled, (state, { payload }) => ({
        loading: false,
        success: true,
        order: payload,
      }))
      .addCase(createOrder.rejected, failed)
  },
})

const orderDetailsSlice = createSlice({
  name: 'orderDetails',
  initialState: { loading: true, orderItems: [], shippingAddress: {} },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getOrderDetails.pending, (state) => ({ ...state, loading: true }))
      .addCase(getOrderDetails.fulfilled, (state, { payload }) => ({
        loading: false,
        order: payload,
      }))
      .addCase(getOrderDetails.rejected, failed)
  },
})

const orderPaySlice = createSlice({
  name: 'orderPay',
  initialState: {},
  reducers: {
    orderPayReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(payOrder.pending, () => ({ loading: true }))
      .addCase(payOrder.fulfilled, () => ({ loading: false, success: true }))
      .addCase(payOrder.rejected, failed)
  },
})

const orderDeliverSlice = createSlice({
  name: 'orderDeliver',
  initialState: {},
  reducers: {
    orderDeliverReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(deliverOrder.pending, () => ({ loading: true }))
      .addCase(deliverOrder.fulfilled, () => ({ loading: false, success: true }))
      .addCase(deliverOrder.rejected, failed)
  },
})

const myOrderListSlice = createSlice({
  name: 'myOrderList',
  initialState: { orders: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(listMyOrders.pending, () => ({ loading: true }))
      .addCase(listMyOrders.fulfilled, (state, { payload }) => ({
        loading: false,
        orders: payload,
      }))
      .addCase(listMyOrders.rejected, failed)
      .addCase(signedOut, () => ({ orders: [] }))
  },
})

const orderListSlice = createSlice({
  name: 'orderList',
  initialState: { orders: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(listOrders.pending, () => ({ loading: true }))
      .addCase(listOrders.fulfilled, (state, { payload }) => ({ loading: false, orders: payload }))
      .addCase(listOrders.rejected, failed)
  },
})

export const { orderPayReset } = orderPaySlice.actions
export const { orderDeliverReset } = orderDeliverSlice.actions

export const orderReducers = {
  createOrder: createOrderSlice.reducer,
  orderDetails: orderDetailsSlice.reducer,
  orderPay: orderPaySlice.reducer,
  orderDeliver: orderDeliverSlice.reducer,
  myOrderList: myOrderListSlice.reducer,
  orderList: orderListSlice.reducer,
}
