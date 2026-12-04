import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Button, Card, Col, Image, ListGroup, Row } from 'react-bootstrap'
import CheckoutSteps from '../components/CheckoutSteps'
import { Link, useNavigate } from 'react-router-dom'
import Message from '../components/Message'
import { createOrder } from '../redux/actions/orderActions'

const PlaceOrderScreen = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const cart = useSelector(state => state.cart)

  const addDecimals = num => {
    return (Math.round(num * 100) /100).toFixed(2)
  }

  // Derived values: computed locally instead of being written onto Redux state
  const itemsTotal = cart.cartItems.reduce((acc, curItem) => acc + curItem.price * curItem.qty, 0)
  const itemsPrice = addDecimals(itemsTotal)
  const shippingPrice = addDecimals(Number(itemsPrice) > 5000 ? 100 : 50)
  const taxPrice = addDecimals(Number((0.05 * Number(itemsPrice)).toFixed(2)))
  const totalPrice = (Number(itemsPrice) + Number(shippingPrice) + Number(taxPrice)).toFixed(2)

  const orderCreate = useSelector(state => state.createOrder)
  const { order, success, error } = orderCreate

  useEffect(() => {
    if(success) {
      navigate(`/orders/${order._id}`)
    }
    // eslint-disable-next-line
  }, [navigate, success])

  const placeorderHandler = () => {
    dispatch(createOrder({
      orderItems: cart.cartItems,
      shippingAddress: cart.shippingAddress,
      paymentMethod: cart.paymentMethod,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    }))
  }

  return (
    <>
      <CheckoutSteps step1 step2 step3 step4 />
      <Row>
        <Col md={8}>
          <ListGroup variant='flush'>
            <ListGroup.Item>
              <h2>Shipping</h2>
              <p>
                <strong>Address: </strong>
                { cart.shippingAddress.address}, { cart.shippingAddress.city}{' '} 
                { cart.shippingAddress.postalCode},{' '}
                { cart.shippingAddress.country }
              </p>
            </ListGroup.Item>
            <ListGroup.Item>
              <h2>Payment method</h2>
              <strong>Method: </strong>
              { cart.paymentMethod }
            </ListGroup.Item>
            <ListGroup.Item>
              <h2>Order items</h2>
              { cart.cartItems.length === 0 ? <Message>Your cart is empty</Message> : (
                <ListGroup variant='flush'>
                  { cart.cartItems.map((item, i) => (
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
                  <Col>${ shippingPrice }</Col>
                </Row>
              </ListGroup.Item>
              <ListGroup.Item>
                <Row>
                  <Col>Tax</Col>
                  <Col>${ taxPrice }</Col>
                </Row>
              </ListGroup.Item>
              <ListGroup.Item>
                <Row>
                  <Col>Total</Col>
                  <Col>${ totalPrice }</Col>
                </Row>
              </ListGroup.Item>
              <ListGroup.Item>
                {error && <Message variant='danger'>{error}</Message>}
              </ListGroup.Item>
              <ListGroup.Item>
                <Button 
                  type='button' 
                  className='btn-block' 
                  disabled={cart.cartItems.length === 0}
                  onClick={placeorderHandler}>
                  Place order
                </Button>
              </ListGroup.Item>
            </ListGroup>
          </Card>
        </Col>
      </Row>
    </>
  )
}

export default PlaceOrderScreen
