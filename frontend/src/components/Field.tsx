import React from 'react'

import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
}

/** A labelled text input */
const Field = ({ id, label, className, ...props }: FieldProps) => (
  <div className={cn('grid gap-2', className)}>
    <Label htmlFor={id}>{label}</Label>
    <Input id={id} {...props} />
  </div>
)

export default Field
