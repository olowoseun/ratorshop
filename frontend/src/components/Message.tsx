import React, { type ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, type LucideIcon } from 'lucide-react'

import { Alert, AlertDescription } from '@/components/ui/alert'

/** The variant names the screens use (from Bootstrap) */
type MessageVariant = 'info' | 'success' | 'warning' | 'danger'

const styles: Record<
  MessageVariant,
  { variant: 'default' | 'success' | 'warning' | 'destructive'; icon: LucideIcon }
> = {
  info: { variant: 'default', icon: Info },
  success: { variant: 'success', icon: CircleCheck },
  warning: { variant: 'warning', icon: TriangleAlert },
  danger: { variant: 'destructive', icon: CircleAlert },
}

interface MessageProps {
  variant?: MessageVariant
  children: ReactNode
}

const Message = ({ variant = 'info', children }: MessageProps) => {
  const { variant: alertVariant, icon: Icon } = styles[variant]
  // Only problems interrupt a screen reader; notes like "Your cart is empty" are a status
  const urgent = variant === 'danger' || variant === 'warning'
  return (
    <Alert variant={alertVariant} role={urgent ? 'alert' : 'status'} className="mb-4">
      <Icon aria-hidden="true" />
      <AlertDescription>
        <div>{children}</div>
      </AlertDescription>
    </Alert>
  )
}

export default Message
