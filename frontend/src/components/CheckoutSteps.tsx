import React from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'

import { cn } from '@/lib/utils'

interface CheckoutStepsProps {
  step1?: boolean
  step2?: boolean
  step3?: boolean
  step4?: boolean
}

const steps = [
  { to: '/signin', label: 'Sign in' },
  { to: '/shipping', label: 'Shipping' },
  { to: '/payment', label: 'Payment' },
  { to: '/placeorder', label: 'Place order' },
]

/** Progress through checkout: the last enabled step is the current one */
const CheckoutSteps = ({ step1, step2, step3, step4 }: CheckoutStepsProps) => {
  const enabled = [step1, step2, step3, step4].map(Boolean)
  const current = enabled.lastIndexOf(true)

  return (
    <nav aria-label="Checkout progress" className="mb-6">
      <ol className="m-0 flex list-none items-start p-0">
        {steps.map((step, index) => {
          const state = index === current ? 'current' : enabled[index] ? 'done' : 'todo'
          const content = (
            <>
              <span
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-full border bg-background text-xs font-semibold',
                  state === 'current' && 'border-primary bg-primary text-primary-foreground',
                  state === 'done' && 'border-primary text-primary',
                  state === 'todo' && 'border-border text-muted-foreground',
                )}
              >
                {state === 'done' ? <Check className="size-4" aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={cn(
                  'text-xs whitespace-nowrap sm:text-sm',
                  state === 'todo' ? 'text-muted-foreground' : 'font-medium text-foreground',
                )}
              >
                {step.label}
              </span>
            </>
          )
          const stepClass = 'relative z-10 flex flex-col items-center gap-1.5 rounded-md text-center'
          return (
            <li key={step.to} className="relative flex flex-1 justify-center">
              {/* The line to the next step, from this circle's edge to the next one's */}
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    'absolute top-3.5 right-[calc(-50%+1.25rem)] left-[calc(50%+1.25rem)] h-px',
                    index < current ? 'bg-primary' : 'bg-border',
                  )}
                />
              )}
              {state === 'done' ? (
                <Link
                  to={step.to}
                  className={cn(
                    stepClass,
                    'no-underline hover:no-underline [&:hover>span:first-child]:bg-accent',
                  )}
                >
                  {content}
                </Link>
              ) : (
                <span
                  aria-current={state === 'current' ? 'step' : undefined}
                  aria-disabled={state === 'todo' || undefined}
                  className={stepClass}
                >
                  {content}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

export default CheckoutSteps
