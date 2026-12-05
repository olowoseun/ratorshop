import React from 'react'
import { BrowserRouter as Router, Navigate, Route, Routes, useParams } from 'react-router-dom'
import ShopLayout from './components/layout/ShopLayout'
import AdminLayout from './components/layout/AdminLayout'
import HomeScreen from './screens/HomeScreen'
import ProductScreen from './screens/ProductScreen'
import CartScreen from './screens/CartScreen'
import SigninScreen from './screens/SigninScreen'
import SignupScreen from './screens/SignupScreen'
import ProfileScreen from './screens/ProfileScreen'
import ShippingScreen from './screens/ShippingScreen'
import PaymentScreen from './screens/PaymentScreen'
import PlaceOrderScreen from './screens/PlaceOrderScreen'
import OrderScreen from './screens/OrderScreen'
import UserListScreen from './screens/UserListScreen'
import UserEditScreen from './screens/UserEditScreen'
import ProductListScreen from './screens/ProductListScreen'
import ProductEditScreen from './screens/ProductEditScreen'
import OrderListScreen from './screens/OrderListScreen'
import { toSearchParams } from './utils/productFilters'

/** The home page's old path URLs (/search/:keyword/page/:pageNumber), kept for old links */
const LegacySearchRedirect = () => {
  const { keyword, pageNumber } = useParams()
  const query = toSearchParams({ keyword, page: pageNumber ? Number(pageNumber) : undefined })
  return <Navigate replace to={`/?${query.toString()}`} />
}

const App = () => {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route element={<ShopLayout />}>
          <Route path="/orders/:id" element={<OrderScreen />} />
          <Route path="/placeorder" element={<PlaceOrderScreen />} />
          <Route path="/payment" element={<PaymentScreen />} />
          <Route path="/shipping" element={<ShippingScreen />} />
          <Route path="/signin" element={<SigninScreen />} />
          <Route path="/signup" element={<SignupScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/products/:id" element={<ProductScreen />} />
          <Route path="/cart/:id?" element={<CartScreen />} />
          <Route path="/search/:keyword" element={<LegacySearchRedirect />} />
          <Route path="/page/:pageNumber" element={<LegacySearchRedirect />} />
          <Route path="/search/:keyword/page/:pageNumber" element={<LegacySearchRedirect />} />
          <Route path="/" element={<HomeScreen />} />
        </Route>
        {/* AdminLayout lets only admins in */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate replace to="users" />} />
          <Route path="users" element={<UserListScreen />} />
          <Route path="users/:id/edit" element={<UserEditScreen />} />
          <Route path="products" element={<ProductListScreen />} />
          <Route path="products/:pageNumber" element={<ProductListScreen />} />
          <Route path="products/:id/edit" element={<ProductEditScreen />} />
          <Route path="orders" element={<OrderListScreen />} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
