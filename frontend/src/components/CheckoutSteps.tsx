import React from 'react'
import { Nav } from 'react-bootstrap'
import { LinkContainer } from 'react-router-bootstrap'

interface CheckoutStepsProps {
  step1?: boolean
  step2?: boolean
  step3?: boolean
  step4?: boolean
}

const Step = ({ enabled, to, label }: { enabled?: boolean; to: string; label: string }) => (
  <Nav.Item>
    {enabled ? (
      <LinkContainer to={to}>
        <Nav.Link>{label}</Nav.Link>
      </LinkContainer>
    ) : (
      <Nav.Link disabled>{label}</Nav.Link>
    )}
  </Nav.Item>
)

const CheckoutSteps = ({ step1, step2, step3, step4 }: CheckoutStepsProps) => {
  return (
    <Nav className="justify-content-center mb-4">
      <Step enabled={step1} to="/signin" label="Sign in" />
      <Step enabled={step2} to="/shipping" label="Shipping" />
      <Step enabled={step3} to="/payment" label="Payment" />
      <Step enabled={step4} to="/placeorder" label="Place order" />
    </Nav>
  )
}

export default CheckoutSteps
