import React, { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { pageTitle } from '@/lib/typography'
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
      <h1 className={`${pageTitle} mb-6`}>Payment method</h1>
      <form onSubmit={submitHandler} className="m-0 grid gap-6">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-3 w-auto p-0 text-sm font-medium">Select payment method</legend>
          <RadioGroup name="paymentMethod" value={paymentMethod} onValueChange={setPaymentMethod}>
            {methods.map(({ value, label }) => (
              <Label
                key={value}
                htmlFor={value}
                className="cursor-pointer gap-3 rounded-lg border p-4 font-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent"
              >
                <RadioGroupItem value={value} id={value} />
                {label}
              </Label>
            ))}
          </RadioGroup>
        </fieldset>
        <Button type="submit" className="w-full">
          Continue
        </Button>
      </form>
    </FormContainer>
  )
}

export default PaymentScreen
