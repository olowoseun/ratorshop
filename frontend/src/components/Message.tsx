import React, { type ReactNode } from 'react'
import { Alert } from 'react-bootstrap'
import type { Variant } from 'react-bootstrap/esm/types'

interface MessageProps {
  variant?: Variant
  children: ReactNode
}

const Message = ({ variant = 'info', children }: MessageProps) => {
  return <Alert variant={variant}>{children}</Alert>
}

export default Message
