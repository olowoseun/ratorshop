import React from 'react'
import { BrowserRouter as Router, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import Header from './components/Header'
import Footer from './components/Footer'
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
      <Header />
      <main>
        <Container className="py-3">
          <Routes>
            <Route path="/orders/:id" element={<OrderScreen />} />
            <Route path="/placeorder" element={<PlaceOrderScreen />} />
            <Route path="/payment" element={<PaymentScreen />} />
            <Route path="/shipping" element={<ShippingScreen />} />
            <Route path="/signin" element={<SigninScreen />} />
            <Route path="/signup" element={<SignupScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="/products/:id" element={<ProductScreen />} />
            <Route path="/cart/:id?" element={<CartScreen />} />
            <Route path="/admin/users/:id/edit" element={<UserEditScreen />} />
            <Route path="/admin/users" element={<UserListScreen />} />
            <Route path="/admin/products/:id/edit" element={<ProductEditScreen />} />
            <Route path="/admin/products" element={<ProductListScreen />} />
            <Route path="/admin/products/:pageNumber" element={<ProductListScreen />} />
            <Route path="/admin/orders" element={<OrderListScreen />} />
            <Route path="/search/:keyword" element={<LegacySearchRedirect />} />
            <Route path="/page/:pageNumber" element={<LegacySearchRedirect />} />
            <Route path="/search/:keyword/page/:pageNumber" element={<LegacySearchRedirect />} />
            <Route path="/" element={<HomeScreen />} />
          </Routes>
        </Container>
      </main>
      <Footer />
    </Router>
  )
}

export default App
