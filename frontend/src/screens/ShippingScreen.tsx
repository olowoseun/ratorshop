import React, { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { pageTitle } from '@/lib/typography'
import Field from '../components/Field'
import { useNavigate } from 'react-router-dom'

import CheckoutSteps from '../components/CheckoutSteps'
import FormContainer from '../components/FormContainer'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { saveShippingAddress } from '../redux/slices/cartSlice'

const fields = [
  { name: 'address', label: 'Address', placeholder: 'Enter address', autoComplete: 'street-address' },
  { name: 'city', label: 'City', placeholder: 'Enter city', autoComplete: 'address-level2' },
  { name: 'postalCode', label: 'Postal code', placeholder: 'Enter postal code', autoComplete: 'postal-code' },
  { name: 'country', label: 'Country', placeholder: 'Enter country', autoComplete: 'country-name' },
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
      <h1 className={`${pageTitle} mb-6`}>Shipping</h1>
      <form onSubmit={submitHandler} className="m-0 grid gap-4">
        {fields.map(({ name, label, placeholder, autoComplete }) => (
          <Field
            key={name}
            id={name}
            label={label}
            placeholder={placeholder}
            autoComplete={autoComplete}
            value={form[name]}
            required
            onChange={(e) => setForm({ ...form, [name]: e.target.value })}
          />
        ))}
        <Button type="submit" className="mt-2 w-full">
          Continue
        </Button>
      </form>
    </FormContainer>
  )
}

export default ShippingScreen
