// One slice per piece of order state, each keeping the shape of the reducer it replaced.
import { createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

import type {
  CreateOrderBody,
  OrderDTO,
  OrderWithUser,
  OrderWithUserName,
  PayOrderBody,
  RequestStatus,
} from '../../types'
import { apiThunk, authConfig, failed } from '../apiHelpers'
import { signedOut } from '../sessionActions'

// ---------- Thunks ----------

export const createOrder = apiThunk<OrderDTO, CreateOrderBody>(
  'createOrder/create',
  async (order, { getState }) =>
    (await axios.post<OrderDTO>('/api/orders', order, authConfig(getState, { json: true }))).data
)

export const getOrderDetails = apiThunk<OrderWithUser, string>(
  'orderDetails/load',
  async (id, { getState }) =>
    (await axios.get<OrderWithUser>(`/api/orders/${id}`, authConfig(getState))).data
)

export const payOrder = apiThunk<OrderDTO, { orderId: string; paymentResult: PayOrderBody }>(
  'orderPay/pay',
  async ({ orderId, paymentResult }, { getState }) =>
    (
      await axios.put<OrderDTO>(
        `/api/orders/${orderId}/pay`,
        paymentResult,
        authConfig(getState, { json: true })
      )
    ).data
)

export const deliverOrder = apiThunk<OrderDTO, { _id: string }>(
  'orderDeliver/deliver',
  async (order, { getState }) =>
    (await axios.put<OrderDTO>(`/api/orders/${order._id}/deliver`, {}, authConfig(getState))).data
)

export const listMyOrders = apiThunk<OrderDTO[]>(
  'myOrderList/load',
  async (_, { getState }) =>
    (await axios.get<OrderDTO[]>('/api/orders/myorders', authConfig(getState))).data
)

export const listOrders = apiThunk<OrderWithUserName[]>(
  'orderList/load',
  async (_, { getState }) =>
    (await axios.get<OrderWithUserName[]>('/api/orders', authConfig(getState))).data
)

// ---------- Slices ----------

export interface CreateOrderState extends RequestStatus {
  order?: OrderDTO
}

const createOrderSlice = createSlice({
  name: 'createOrder',
  initialState: {} as CreateOrderState,
  reducers: {
    // Cleared once the new order is shown, so the next checkout starts fresh
    createOrderReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, () => ({ loading: true }))
      .addCase(createOrder.fulfilled, (_state, { payload }) => ({
        loading: false,
        success: true,
        order: payload,
      }))
      .addCase(createOrder.rejected, failed)
  },
})

export interface OrderDetailsState extends RequestStatus {
  order?: OrderWithUser
}

const orderDetailsSlice = createSlice({
  name: 'orderDetails',
  initialState: { loading: true } as OrderDetailsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getOrderDetails.pending, (state) => ({ ...state, loading: true }))
      .addCase(getOrderDetails.fulfilled, (_state, { payload }) => ({
        loading: false,
        order: payload,
      }))
      .addCase(getOrderDetails.rejected, failed)
  },
})

const orderPaySlice = createSlice({
  name: 'orderPay',
  initialState: {} as RequestStatus,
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
  initialState: {} as RequestStatus,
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

export interface OrderListState<TOrder> extends RequestStatus {
  orders?: TOrder[]
}

const myOrderListSlice = createSlice({
  name: 'myOrderList',
  initialState: { orders: [] } as OrderListState<OrderDTO>,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(listMyOrders.pending, () => ({ loading: true }))
      .addCase(listMyOrders.fulfilled, (_state, { payload }) => ({
        loading: false,
        orders: payload,
      }))
      .addCase(listMyOrders.rejected, failed)
      .addCase(signedOut, () => ({ orders: [] }))
  },
})

const orderListSlice = createSlice({
  name: 'orderList',
  initialState: { orders: [] } as OrderListState<OrderWithUserName>,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(listOrders.pending, () => ({ loading: true }))
      .addCase(listOrders.fulfilled, (_state, { payload }) => ({ loading: false, orders: payload }))
      .addCase(listOrders.rejected, failed)
  },
})

export const { createOrderReset } = createOrderSlice.actions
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
