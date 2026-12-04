import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { Button, Col, Form } from 'react-bootstrap'
import { savePaymentMethod } from '../redux/actions/cartActions'
import FormContainer from '../components/FormContainer'
import CheckoutSteps from '../components/CheckoutSteps'

const PaymentScreen = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const cart = useSelector(state => state.cart)
  const { shippingAddress } = cart

  // Navigating has to happen in an effect, not while rendering
  useEffect(() => {
    if(!shippingAddress) navigate('/shipping')
  }, [navigate, shippingAddress])

  const [paymentMethod, setPaymentMethod] = useState('PayPal')

  const submitHandler = e => {
    e.preventDefault()
    dispatch(savePaymentMethod(paymentMethod))
    navigate('/placeorder')
  }

  return (
    <FormContainer>
      <CheckoutSteps step1 step2 step3 />
      <h1>Payment method</h1>
      <Form onSubmit={submitHandler}>
        <Form.Group>
          <Form.Label as='legend'>Select payment method</Form.Label>
          <Col>
            <Form.Check 
              type='radio' 
              label='PayPal or Credit card'
              id='PayPal'
              name='paymentMethod'
              value='PayPal'
              checked
              onChange={e => setPaymentMethod(e.target.value)} />
            <Form.Check 
              type='radio' 
              label='Stripe'
              id='Stripe'
              name='paymentMethod'
              value='Stripe'
              onChange={e => setPaymentMethod(e.target.value)} />
          </Col>
        </Form.Group>
        <Button
          type='submit'
          variant='primary'>
          Continue
        </Button>
      </Form>
    </FormContainer>
  )
}

export default PaymentScreen
