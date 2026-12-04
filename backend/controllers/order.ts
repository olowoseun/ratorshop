import type { ParamsDictionary } from 'express-serve-static-core'
import asyncHandler from 'express-async-handler'

import { getAuthUser } from '../middleware/auth.js'
import Order from '../models/order.js'
import type { IUser } from '../models/user.js'
import type { CreateOrderBody, PayOrderBody } from '../types/api.js'

type IdParams = { id: string }

// @desc Create new order
// @route POST /api/orders
// @access Private
const addOrderItems = asyncHandler<ParamsDictionary, unknown, CreateOrderBody>(async (req, res) => {
  const user = getAuthUser(req, res)
  const {
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  } = req.body

  // Checked at runtime: a request may leave orderItems out despite the type
  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    res.status(400)
    throw new Error('No order items.')
  }
  const order = new Order({
    orderItems,
    user: user._id,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    taxPrice,
    shippingPrice,
    totalPrice,
  })

  const createdOrder = await order.save()
  res.status(201).json(createdOrder)
})

// @desc Get order by Id
// @route GET /api/orders/:id
// @access Private
const getOrderById = asyncHandler<IdParams>(async (req, res) => {
  const order = await Order.findById(req.params.id).populate<{
    user: Pick<IUser, 'name' | 'email'>
  }>('user', 'name email')

  if (!order) {
    res.status(404)
    throw new Error('Order not found.')
  }
  res.json(order)
})

// @desc Update order to paid
// @route PUT /api/orders/:id/pay
// @access Private
const updateOrderToPaid = asyncHandler<IdParams, unknown, PayOrderBody>(async (req, res) => {
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        isPaid: true,
        paidAt: Date.now(),
        paymentResult: {
          id: req.body.id,
          status: req.body.status,
          update_time: req.body.update_time,
          email_address: req.body.payer?.email_address,
        },
      },
    },
    { returnDocument: 'after' }
  )

  if (!order) {
    res.status(404)
    throw new Error('Order not found.')
  }

  res.json(order)
})

// @desc Update order to delivered
// @route PUT /api/orders/:id/deliver
// @access Private/Admin
const updateOrderToDelivered = asyncHandler<IdParams>(async (req, res) => {
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      $set: {
        isDelivered: true,
        deliveredAt: Date.now(),
      },
    },
    { returnDocument: 'after' }
  )

  if (!order) {
    res.status(404)
    throw new Error('Order not found.')
  }

  res.json(order)
})

// @desc Get signed in user orders
// @route GET /api/orders/myorders
// @access Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: getAuthUser(req, res)._id })

  res.json(orders)
})

// @desc Get all orders
// @route GET /api/orders
// @access Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate<{ user: Pick<IUser, 'name'> }>('user', 'id name')

  res.json(orders)
})

export {
  addOrderItems,
  getOrderById,
  updateOrderToDelivered,
  updateOrderToPaid,
  getMyOrders,
  getOrders,
}
