import React, { useEffect, useState, type ComponentProps } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js'

import { Button } from '@/components/ui/button'
import { pageTitle } from '@/lib/typography'
import Message from '../components/Message'
import Loader from '../components/Loader'
import { Detail, OrderItemList, OrderSection, OrderSummary } from '../components/OrderDetails'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import {
  deliverOrder,
  getOrderDetails,
  orderDeliverReset,
  orderPayReset,
  payOrder,
} from '../redux/slices/orderSlices'
import type { PayOrderBody } from '../types'
import { formatPrice } from '../utils/prices'
import { useRequiredParam } from '../utils/useRequiredParam'

type PayPalButtonsProps = ComponentProps<typeof PayPalButtons>
type CreatePayPalOrder = NonNullable<PayPalButtonsProps['createOrder']>
type ApprovePayPalOrder = NonNullable<PayPalButtonsProps['onApprove']>

const OrderScreen = () => {
  const navigate = useNavigate()
  const orderId = useRequiredParam('id')
  const dispatch = useAppDispatch()

  const [paypalClientId, setPaypalClientId] = useState<string | null>(null)
  const [paypalError, setPaypalError] = useState<string | null>(null)

  const { order, loading, error } = useAppSelector((state) => state.orderDetails)
  const { userInfo } = useAppSelector((state) => state.userSignin)
  const { loading: loadingPay, success: successPay } = useAppSelector((state) => state.orderPay)
  const { loading: loadingDeliver, success: successDeliver } = useAppSelector(
    (state) => state.orderDeliver
  )

  // Derived for display only: never write into state from the store
  const itemsPrice = order
    ? order.orderItems.reduce((acc, item) => acc + item.price * item.qty, 0)
    : 0

  useEffect(() => {
    if (!userInfo) {
      navigate('/signin')
      return
    }

    // Refetch when the cached order is another one, or after paying or delivering
    if (!order || order._id !== orderId || successPay || successDeliver) {
      dispatch(orderPayReset())
      dispatch(orderDeliverReset())
      void dispatch(getOrderDetails(orderId))
    }
  }, [orderId, dispatch, navigate, successPay, successDeliver, order, userInfo])

  // The PayPal client id is only needed to pay, so fetch it once an unpaid order is shown
  const needsPayPal = Boolean(order && !order.isPaid)
  useEffect(() => {
    if (!needsPayPal || paypalClientId) return
    let cancelled = false
    axios
      .get<string>('/api/config/paypal')
      .then(({ data }) => {
        if (!cancelled) setPaypalClientId(data)
      })
      .catch(() => {
        if (!cancelled) setPaypalError('PayPal is unavailable right now. Please try again later.')
      })
    return () => {
      cancelled = true
    }
  }, [needsPayPal, paypalClientId])

  const createPayPalOrder: CreatePayPalOrder = (_data, actions) =>
    actions.order.create({
      intent: 'CAPTURE',
      purchase_units: [
        { amount: { currency_code: 'USD', value: formatPrice(order?.totalPrice ?? 0) } },
      ],
    })

  const approvePayPalOrder: ApprovePayPalOrder = async (_data, actions) => {
    if (!actions.order) throw new Error('PayPal did not return an order to capture')
    const capture = await actions.order.capture()
    // Send the fields the API stores with the order
    const paymentResult: PayOrderBody = {
      id: capture.id,
      status: capture.status,
      update_time: capture.update_time,
      payer: {
        email_address:
          capture.payment_source?.paypal?.email_address ??
          // Deprecated, but card payments may still only report the email here
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          capture.payer?.email_address,
      },
    }
    await dispatch(payOrder({ orderId, paymentResult }))
  }

  const deliverHandler = () => {
    if (order) void dispatch(deliverOrder(order))
  }

  if (loading) return <Loader />
  if (error) return <Message variant="danger">{error}</Message>
  if (!order) return null

  return (
    <>
      <h1 className={`${pageTitle} mb-6 break-all`}>Order {order._id}</h1>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid min-w-0 gap-6 self-start">
          <OrderSection title="Shipping">
            <Detail label="Name">{order.user.name}</Detail>
            <Detail label="Email">
              <a
                href={`mailto:${order.user.email}`}
                className="text-foreground underline underline-offset-4"
              >
                {order.user.email}
              </a>
            </Detail>
            <Detail label="Address">
              {order.shippingAddress.address}, {order.shippingAddress.city}{' '}
              {order.shippingAddress.postalCode}, {order.shippingAddress.country}
            </Detail>
            {order.isDelivered ? (
              <Message variant="success">Delivered on {order.deliveredAt}</Message>
            ) : (
              <Message variant="danger">Not delivered</Message>
            )}
          </OrderSection>
          <OrderSection title="Payment method">
            <Detail label="Method">{order.paymentMethod}</Detail>
            {order.isPaid ? (
              <Message variant="success">Paid on {order.paidAt}</Message>
            ) : (
              <Message variant="danger">Not paid</Message>
            )}
          </OrderSection>
          <OrderSection title="Order items">
            {order.orderItems.length === 0 ? (
              <Message>Order is empty</Message>
            ) : (
              <OrderItemList items={order.orderItems} />
            )}
          </OrderSection>
        </div>
        <div className="self-start lg:sticky lg:top-24">
          <OrderSummary
            itemsPrice={itemsPrice}
            shippingPrice={order.shippingPrice}
            taxPrice={order.taxPrice}
            totalPrice={order.totalPrice}
          >
            {!order.isPaid && (
              <div>
                {loadingPay && <Loader />}
                {paypalError ? (
                  <Message variant="danger">{paypalError}</Message>
                ) : !paypalClientId ? (
                  <Loader />
                ) : (
                  <PayPalScriptProvider options={{ clientId: paypalClientId, currency: 'USD' }}>
                    <PayPalButtons createOrder={createPayPalOrder} onApprove={approvePayPalOrder} />
                  </PayPalScriptProvider>
                )}
              </div>
            )}
            {loadingDeliver && <Loader />}
            {userInfo?.isAdmin && order.isPaid && !order.isDelivered && (
              <Button type="button" size="lg" className="w-full" onClick={deliverHandler}>
                Mark as delivered
              </Button>
            )}
          </OrderSummary>
        </div>
      </div>
    </>
  )
}

export default OrderScreen
