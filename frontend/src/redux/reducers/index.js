import { combineReducers } from '@reduxjs/toolkit'
import { productReducers } from '../slices/productSlices'
import cart from '../slices/cartSlice'
import { userReducers } from '../slices/userSlices'
import { 
  creareOrderReducer as createOrder, 
  orderListReducer as orderList,
  orderDetailsReducer as orderDetails,
  orderDeliverReducer as orderDeliver,
  orderPayReducer as orderPay,
  myOrderListReducer as myOrderList } from './orderReducers'

const rootReducer = combineReducers({
  ...productReducers,
  ...userReducers,
  cart,
  createOrder,
  myOrderList,
  orderDeliver,
  orderDetails,
  orderList,
  orderPay,
})

export default rootReducer