import React, { useState, type FormEvent } from 'react'
import { Button, Form } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

import CheckoutSteps from '../components/CheckoutSteps'
import FormContainer from '../components/FormContainer'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { saveShippingAddress } from '../redux/slices/cartSlice'

const fields = [
  { name: 'address', label: 'Address', placeholder: 'Enter address' },
  { name: 'city', label: 'City', placeholder: 'Enter city' },
  { name: 'postalCode', label: 'Postal code', placeholder: 'Enter postal code' },
  { name: 'country', label: 'Country', placeholder: 'Enter country' },
] as const

const ShippingScreen = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { shippingAddress } = useAppSelector((state) => state.cart)

  const [form, setForm] = useState({
    address: shippingAddress.address ?? '',
    city: shippingAddress.city ?? '',
    postalCode: shippingAddress.postalCode ?? '',
    country: shippingAddress.country ?? '',
  })

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    dispatch(saveShippingAddress(form))
    navigate('/payment')
  }

  return (
    <FormContainer>
      <CheckoutSteps step1 step2 />
      <h1>Shipping</h1>
      <Form onSubmit={submitHandler}>
        {fields.map(({ name, label, placeholder }) => (
          <Form.Group controlId={name} key={name}>
            <Form.Label>{label}</Form.Label>
            <Form.Control
              type="text"
              placeholder={placeholder}
              value={form[name]}
              required
              onChange={(e) => setForm({ ...form, [name]: e.target.value })}
            />
          </Form.Group>
        ))}
        <Button type="submit" variant="primary">
          Continue
        </Button>
      </Form>
    </FormContainer>
  )
}

export default ShippingScreen
