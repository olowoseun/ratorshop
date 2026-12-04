import React, { useEffect, useState, type FormEvent } from 'react'
import { Button, Col, Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

import CheckoutSteps from '../components/CheckoutSteps'
import FormContainer from '../components/FormContainer'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { savePaymentMethod } from '../redux/slices/cartSlice'
import { isCompleteAddress } from '../utils/address'

const methods = [
  { value: 'PayPal', label: 'PayPal or Credit card' },
  { value: 'Stripe', label: 'Stripe' },
]

const PaymentScreen = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { shippingAddress, paymentMethod: savedMethod } = useAppSelector((state) => state.cart)

  // Navigating has to happen in an effect, not while rendering
  useEffect(() => {
    if (!isCompleteAddress(shippingAddress)) navigate('/shipping')
  }, [navigate, shippingAddress])

  const [paymentMethod, setPaymentMethod] = useState(savedMethod || 'PayPal')

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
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
          <Form.Label as="legend">Select payment method</Form.Label>
          <Col>
            {methods.map(({ value, label }) => (
              <Form.Check
                key={value}
                type="radio"
                label={label}
                id={value}
                name="paymentMethod"
                value={value}
                checked={paymentMethod === value}
                onChange={(e) => setPaymentMethod(e.target.value)}
              />
            ))}
          </Col>
        </Form.Group>
        <Button type="submit" variant="primary">
          Continue
        </Button>
      </Form>
    </FormContainer>
  )
}

export default PaymentScreen
