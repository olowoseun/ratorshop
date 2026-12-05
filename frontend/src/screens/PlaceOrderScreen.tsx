import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'

import CheckoutSteps from '../components/CheckoutSteps'
import Message from '../components/Message'
import { Detail, OrderItemList, OrderSection, OrderSummary } from '../components/OrderDetails'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { clearCart } from '../redux/slices/cartSlice'
import { createOrder, createOrderReset } from '../redux/slices/orderSlices'
import { isCompleteAddress } from '../utils/address'
import { computeOrderPrices } from '../utils/prices'

const PlaceOrderScreen = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const cart = useAppSelector((state) => state.cart)
  const { order, success, error } = useAppSelector((state) => state.createOrder)

  const { shippingAddress, paymentMethod, cartItems } = cart
  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = computeOrderPrices(cartItems)

  // Send the shopper back to a step they skipped; the API would reject the order anyway
  useEffect(() => {
    if (!isCompleteAddress(shippingAddress)) navigate('/shipping')
    else if (!paymentMethod) navigate('/payment')
  }, [navigate, shippingAddress, paymentMethod])

  useEffect(() => {
    if (success && order) {
      // The items are ordered now, so they leave the cart
      dispatch(clearCart())
      navigate(`/orders/${order._id}`)
      dispatch(createOrderReset())
    }
  }, [dispatch, navigate, success, order])

  const placeorderHandler = () => {
    if (!isCompleteAddress(shippingAddress)) return
    void dispatch(
      createOrder({
        orderItems: cartItems,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice,
        taxPrice,
        totalPrice,
      })
    )
  }

  return (
    <>
      <div className="mx-auto max-w-2xl">
        <CheckoutSteps step1 step2 step3 step4 />
      </div>
      <h1 className="sr-only">Review your order</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-w-0 gap-6 self-start">
          <OrderSection title="Shipping">
            <Detail label="Address">
              {shippingAddress.address}, {shippingAddress.city} {shippingAddress.postalCode},{' '}
              {shippingAddress.country}
            </Detail>
          </OrderSection>
          <OrderSection title="Payment method">
            <Detail label="Method">{paymentMethod}</Detail>
          </OrderSection>
          <OrderSection title="Order items">
            {cartItems.length === 0 ? (
              <Message>Your cart is empty</Message>
            ) : (
              <OrderItemList items={cartItems} />
            )}
          </OrderSection>
        </div>
        <div className="self-start lg:sticky lg:top-24">
          <OrderSummary
            itemsPrice={itemsPrice}
            shippingPrice={shippingPrice}
            taxPrice={taxPrice}
            totalPrice={totalPrice}
          >
            {error && <Message variant="danger">{error}</Message>}
            <Button
              type="button"
              size="lg"
              className="w-full"
              disabled={cartItems.length === 0}
              onClick={placeorderHandler}
            >
              Place order
            </Button>
          </OrderSummary>
        </div>
      </div>
    </>
  )
}

export default PlaceOrderScreen
