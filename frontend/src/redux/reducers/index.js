import { combineReducers } from '@reduxjs/toolkit'
import { productReducers } from '../slices/productSlices'
import cart from '../slices/cartSlice'
import { 
  userSigninReducer as userSignin, 
  userSignupReducer as userSignup, 
  userDeleteReducer as userDelete,
  userDetailsReducer as userDetails,
  userListReducer as userList,
  userUpdateReducer as userUpdate,
  userUpdateProfileReducer as userUpdateProfile 
} from './userReducers'
import { 
  creareOrderReducer as createOrder, 
  orderListReducer as orderList,
  orderDetailsReducer as orderDetails,
  orderDeliverReducer as orderDeliver,
  orderPayReducer as orderPay,
  myOrderListReducer as myOrderList } from './orderReducers'

const rootReducer = combineReducers({
  ...productReducers,
  cart,
  createOrder,
  myOrderList,
  orderDeliver,
  orderDetails,
  orderList,
  orderPay,
  userDelete,
  userDetails,
  userList,
  userUpdate,
  userSignin,
  userSignup,
  userUpdateProfile
})

export default rootReducer