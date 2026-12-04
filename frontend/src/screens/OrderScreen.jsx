import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Button, Card, Col, Image, ListGroup, Row } from 'react-bootstrap'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { PayPalButtons, PayPalScriptProvider } from '@paypal/react-paypal-js'
import Message from '../components/Message'
import Loader from '../components/Loader'
import { deliverOrder, getOrderDetails, payOrder } from '../redux/actions/orderActions'
import { ORDER_PAY_RESET, ORDER_DELIVER_RESET } from '../redux/constants/orderTypes'

const OrderScreen = () => {
  const navigate = useNavigate()
  const { id: orderId } = useParams()
  const dispatch = useDispatch()

  const [paypalClientId, setPaypalClientId] = useState(null)
  const [paypalError, setPaypalError] = useState(null)

  const orderDetails = useSelector(state => state.orderDetails)
  const { order, loading, error } = orderDetails
  
  const userSignin = useSelector(state => state.userSignin)
  const { userInfo } = userSignin
  
  const orderPay = useSelector(state => state.orderPay)
  const { loading: loadingPay, success: successPay } = orderPay
  
  const orderDeliver = useSelector(state => state.orderDeliver)
  const { loading: loadingDeliver, success: successDeliver } = orderDeliver

  // Derived for display only: never write into state from the store
  const addDecimals = num => (Math.round(num * 100) / 100).toFixed(2)
  const itemsPrice = order?.orderItems
    ? addDecimals(order.orderItems.reduce((acc, curItem) => acc + curItem.price * curItem.qty, 0))
    : undefined
  
  useEffect(() => {
    if(!userInfo) {
      navigate('/signin')
      return
    }

    if(!order || successPay || successDeliver) {
      dispatch({ type: ORDER_PAY_RESET})
      dispatch({ type: ORDER_DELIVER_RESET})
      dispatch(getOrderDetails(orderId))
    }
  }, [orderId, dispatch, navigate, successPay, successDeliver, order, userInfo])

  // The PayPal client id is only needed to pay, so fetch it once an unpaid order is shown
  const needsPayPal = Boolean(order && !order.isPaid)
  useEffect(() => {
    if (!needsPayPal || paypalClientId) return
    let cancelled = false
    axios
      .get('/api/config/paypal')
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

  const createPayPalOrder = (data, actions) =>
    actions.order.create({
      intent: 'CAPTURE',
      purchase_units: [
        { amount: { currency_code: 'USD', value: Number(order.totalPrice).toFixed(2) } },
      ],
    })

  // The capture result has the fields the API stores: id, status, update_time, payer.email_address
  const approvePayPalOrder = async (data, actions) => {
    const paymentResult = await actions.order.capture()
    dispatch(payOrder(orderId, paymentResult))
  }

  const deliverHandler = () => {
    dispatch(deliverOrder(order))
  }

  return loading ? <Loader /> : error ? <Message variant='danger'>{error}</Message> :
    <>
      <h1>Order {order._id}</h1>
      <Row>
        <Col md={8}>
          <ListGroup variant='flush'>
            <ListGroup.Item>
              <h2>Shipping</h2>
              <p><strong>Name: </strong>{order.user.name}</p>
              <p><strong>Email: </strong><a href={`mailto:${order.user.email}`}>{order.user.email}</a></p>
              <p>
                <strong>Address: </strong>
                { order.shippingAddress.address}, { order.shippingAddress.city}{' '} 
                { order.shippingAddress.postalCode},{' '}
                { order.shippingAddress.country }
              </p>
              {order.isDelivered ? <Message variant='success'>Delivered on {order.deliveredAt}</Message> 
              : <Message variant='danger'>Not delivered</Message>}
            </ListGroup.Item>
            <ListGroup.Item>
              <h2>Payment method</h2>
              <p>
              <strong>Method: </strong>
              { order.paymentMethod }</p>
              {order.isPaid ? <Message variant='success'>Paid on {order.paidAt}</Message> 
              : <Message variant='danger'>Not paid</Message>}
            </ListGroup.Item>
            <ListGroup.Item>
              <h2>Order items</h2>
              { order.orderItems.length === 0 ? <Message>Order is empty</Message> : (
                <ListGroup variant='flush'>
                  { order.orderItems.map((item, i) => (
                    <ListGroup.Item key={i}>
                      <Row>
                        <Col md={1}>
                          <Image src={item.image} alt={item.name} fluid rounded />
                        </Col>
                        <Col>
                          <Link to={`/products/${item.product}`}>
                            {item.name}
                          </Link>
                        </Col>
                        <Col md={4}>
                          { item.qty } x ${ item.price } = ${ item.qty * item.price } 
                        </Col>
                      </Row>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </ListGroup.Item>
          </ListGroup>
        </Col>
        <Col md={4}>
          <Card>
            <ListGroup variant='flush'>
              <ListGroup.Item>
                <h2>Order summary</h2>
              </ListGroup.Item>
              <ListGroup.Item>
                <Row>
                  <Col>Items</Col>
                  <Col>${ itemsPrice }</Col>
                </Row>
              </ListGroup.Item>
              <ListGroup.Item>
                <Row>
                  <Col>Shipping</Col>
                  <Col>${ order.shippingPrice}</Col>
                </Row>
              </ListGroup.Item>
              <ListGroup.Item>
                <Row>
                  <Col>Tax</Col>
                  <Col>${ order.taxPrice}</Col>
                </Row>
              </ListGroup.Item>
              <ListGroup.Item>
                <Row>
                  <Col>Total</Col>
                  <Col>${ order.totalPrice}</Col>
                </Row>
              </ListGroup.Item>
             {!order.isPaid && (
               <ListGroup.Item>
                 {loadingPay && <Loader /> }
                 {paypalError ? (
                   <Message variant='danger'>{paypalError}</Message>
                 ) : !paypalClientId ? (
                   <Loader />
                 ) : (
                   <PayPalScriptProvider options={{ clientId: paypalClientId, currency: 'USD' }}>
                     <PayPalButtons
                       createOrder={createPayPalOrder}
                       onApprove={approvePayPalOrder}
                     />
                   </PayPalScriptProvider>
                 )}
               </ListGroup.Item>
             )}
             {loadingDeliver && <Loader />}
             { userInfo && userInfo.isAdmin && order.isPaid && !order.isDelivered && (
               <ListGroup.Item>
                <Button
                  type='button'
                  className='btn btn-block'
                  onClick={deliverHandler}>
                  Mark as delivered
                </Button>
               </ListGroup.Item>
             )}
            </ListGroup>
          </Card>
        </Col>
      </Row>
    </>
}

export default OrderScreen
