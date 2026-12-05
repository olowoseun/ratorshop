import React, { type ReactNode } from 'react'

interface PageHeaderProps {
  title: string
  description?: string
  /** E.g. the page's main button */
  action?: ReactNode
}

/** An admin page's title, with an optional line of help and an action on the right */
const PageHeader = ({ title, description, action }: PageHeaderProps) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="m-0 p-0 text-2xl font-semibold tracking-tight">{title}</h1>
      {description && <p className="m-0 mt-1 text-sm text-muted-foreground">{description}</p>}
    </div>
    {action}
  </div>
)

export default PageHeader
