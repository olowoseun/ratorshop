import React, { type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { OrderItemDTO } from '../types'
import { formatPrice } from '../utils/prices'

// Shared by the place-order and order screens

/** A card with a heading, e.g. Shipping or Payment method */
export const OrderSection = ({ title, children }: { title: string; children: ReactNode }) => (
  <Card className="gap-4">
    <CardHeader>
      <CardTitle>
        <h2 className="m-0 p-0 text-lg font-semibold">{title}</h2>
      </CardTitle>
    </CardHeader>
    <CardContent className="grid gap-3 text-sm">{children}</CardContent>
  </Card>
)

/** A "Label: value" line in a section */
export const Detail = ({ label, children }: { label: string; children: ReactNode }) => (
  <p className="m-0">
    <span className="text-muted-foreground">{label}: </span>
    {children}
  </p>
)

export const OrderItemList = ({ items }: { items: OrderItemDTO[] }) => (
  <ul className="m-0 list-none divide-y p-0">
    {items.map((item) => (
      <li key={item.product} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
        <img
          src={item.image}
          alt=""
          className="size-14 shrink-0 rounded-md border bg-white object-cover"
        />
        <Link
          to={`/products/${item.product}`}
          className="min-w-0 flex-1 font-medium text-foreground hover:underline"
        >
          {item.name}
        </Link>
        <span className="shrink-0 text-right text-muted-foreground tabular-nums">
          {item.qty} × ${formatPrice(item.price)} ={' '}
          <span className="font-medium text-foreground">${formatPrice(item.qty * item.price)}</span>
        </span>
      </li>
    ))}
  </ul>
)

interface OrderSummaryProps {
  itemsPrice: number
  shippingPrice: number
  taxPrice: number
  totalPrice: number
  /** Actions under the totals, e.g. the Place order button or PayPal */
  children?: ReactNode
}

export const OrderSummary = ({
  itemsPrice,
  shippingPrice,
  taxPrice,
  totalPrice,
  children,
}: OrderSummaryProps) => {
  const rows = [
    ['Items', itemsPrice],
    ['Shipping', shippingPrice],
    ['Tax', taxPrice],
  ] as const
  return (
    <Card className="gap-4 lg:sticky lg:top-24">
      <CardHeader>
        <CardTitle>
          <h2 className="m-0 p-0 text-lg font-semibold">Order summary</h2>
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <dl className="m-0 grid gap-2 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between">
              <dt className="font-normal text-muted-foreground">{label}</dt>
              <dd className="m-0 tabular-nums">${formatPrice(value)}</dd>
            </div>
          ))}
          <div className="mt-1 flex justify-between border-t pt-3 text-base font-semibold">
            <dt>Total</dt>
            <dd className="m-0 tabular-nums">${formatPrice(totalPrice)}</dd>
          </div>
        </dl>
        {children}
      </CardContent>
    </Card>
  )
}
