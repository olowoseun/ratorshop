import React, { type ReactNode } from 'react'

import { Card, CardContent } from '@/components/ui/card'

/** A narrow card for forms: wide forms are harder to fill in. The page around it is full width. */
const FormContainer = ({ children }: { children: ReactNode }) => {
  return (
    <div className="mx-auto w-full max-w-lg">
      <Card>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  )
}

export default FormContainer
