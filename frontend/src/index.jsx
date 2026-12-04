import React from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux'
import { HelmetProvider } from 'react-helmet-async'
import './bootstrap.min.css'
import './index.css';
import App from './App';
import configureStore from './redux/configureStore'

const localStorageCartItems = localStorage.getItem('cartItems')
const localStorageUserInfo = localStorage.getItem('userInfo')
const localStorageShippingAddress = localStorage.getItem('shippingAddress')

const cartItemsFromStorage = localStorageCartItems ? JSON.parse(localStorageCartItems) : [] 
const userInfoFromStorage = localStorageUserInfo ? JSON.parse(localStorageUserInfo) : null
const shippingAddressFromStorage = localStorageShippingAddress ? JSON.parse(localStorageShippingAddress) : {}

const initialState = { 
  cart: {
    cartItems: cartItemsFromStorage,
    shippingAddress: shippingAddressFromStorage 
  },
  userSignin: { userInfo: userInfoFromStorage }
}
const store = configureStore(initialState)

createRoot(document.getElementById('root')).render(
  <HelmetProvider>
    <Provider store={store}>
      <App />
    </Provider>
  </HelmetProvider>
);
