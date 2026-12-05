import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import PageHeader from '../components/admin/PageHeader'
import Loader from '../components/Loader'
import Message from '../components/Message'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { listOrders } from '../redux/slices/orderSlices'
import { formatPrice } from '../utils/prices'

// AdminLayout lets only admins in
const OrderListScreen = () => {
  const dispatch = useAppDispatch()
  const { loading, error, orders = [] } = useAppSelector((state) => state.orderList)

  useEffect(() => {
    // An effect may only return a cleanup function, so don't return dispatch()'s promise
    void dispatch(listOrders())
  }, [dispatch])

  return (
    <>
      <PageHeader title="Orders" description="Every order, with its payment and delivery." />
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : orders.length === 0 ? (
        <Message>No orders yet.</Message>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Order</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead className="hidden md:table-cell">Date</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead>Paid</TableHead>
                <TableHead>Delivered</TableHead>
                <TableHead className="pr-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="pl-4 font-mono text-xs">{order._id}</TableCell>
                  <TableCell>{order.user?.name ?? '—'}</TableCell>
                  <TableCell className="hidden md:table-cell">{order.createdAt.substring(0, 10)}</TableCell>
                  <TableCell className="text-right tabular-nums">
                    ${formatPrice(order.totalPrice)}
                  </TableCell>
                  <TableCell>
                    {order.isPaid ? (
                      <Badge variant="secondary">Paid {order.paidAt?.substring(0, 10)}</Badge>
                    ) : (
                      <Badge variant="destructive">Not paid</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {order.isDelivered ? (
                      <Badge variant="secondary">
                        Delivered {order.deliveredAt?.substring(0, 10)}
                      </Badge>
                    ) : (
                      <Badge variant="outline">Not delivered</Badge>
                    )}
                  </TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button asChild variant="outline" size="sm">
                      <Link to={`/orders/${order._id}`}>Details</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  )
}

export default OrderListScreen
