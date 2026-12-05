import React, { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { sectionTitle } from '@/lib/typography'
import Field from '../components/Field'
import {
  getUserDetails,
  userUpdateProfile,
  userUpdateProfileReset,
} from '../redux/slices/userSlices'
import { formatPrice } from '../utils/prices'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { listMyOrders } from '../redux/slices/orderSlices'
import Message from '../components/Message'
import Loader from '../components/Loader'

const ProfileScreen = () => {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  // The update's success flag is cleared as soon as the profile reloads, so remember it here
  const [updated, setUpdated] = useState(false)

  const dispatch = useAppDispatch()

  const { loading, error, user } = useAppSelector((state) => state.userDetails)
  const { userInfo } = useAppSelector((state) => state.userSignin)
  const { success, error: updateError } = useAppSelector((state) => state.userUpdateProfile)
  const {
    loading: loadingOrders,
    error: errorOrders,
    orders = [],
  } = useAppSelector((state) => state.myOrderList)

  useEffect(() => {
    if (!userInfo) {
      navigate('/signin')
      return
    }

    // userDetails is shared with the admin user editor, so it may hold someone else
    if (!user || user._id !== userInfo._id || success) {
      if (success) setUpdated(true)
      dispatch(userUpdateProfileReset())
      void dispatch(getUserDetails('profile'))
      void dispatch(listMyOrders())
    } else {
      // Fill the form only once the user is loaded
      setName(user.name)
      setEmail(user.email)
    }
  }, [dispatch, navigate, userInfo, user, success])

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setUpdated(false)
    if (password !== confirmPassword) {
      setMessage('Passwords do not match')
      return
    }
    setMessage(null)
    void dispatch(userUpdateProfile({ name, email, password }))
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
      <Card className="gap-4 self-start">
        <CardHeader>
          <CardTitle>
            <h1 className={sectionTitle}>User profile</h1>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {message && <Message variant="danger">{message}</Message>}
          {error && <Message variant="danger">{error}</Message>}
          {updateError && <Message variant="danger">{updateError}</Message>}
          {updated && <Message variant="success">Profile updated</Message>}
          {loading && <Loader />}
          <form onSubmit={submitHandler} className="m-0 grid gap-4">
            <Field
              id="name"
              label="Name"
              autoComplete="name"
              placeholder="Enter name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Field
              id="email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Field
              id="password"
              label="Password"
              type="password"
              autoComplete="new-password"
              placeholder="Leave blank to keep it"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Field
              id="confirmPassword"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            <Button type="submit" className="mt-2 w-full">
              Update
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="min-w-0 gap-4 self-start">
        <CardHeader>
          <CardTitle>
            <h2 className={sectionTitle}>My orders</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loadingOrders ? (
            <Loader />
          ) : errorOrders ? (
            <Message variant="danger">{errorOrders}</Message>
          ) : orders.length === 0 ? (
            <p className="m-0 text-sm text-muted-foreground">You have no orders yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Paid</TableHead>
                  <TableHead>Delivered</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order._id}>
                    <TableCell className="font-mono text-xs">{order._id}</TableCell>
                    <TableCell>{order.createdAt.substring(0, 10)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      ${formatPrice(order.totalPrice)}
                    </TableCell>
                    <TableCell>
                      {order.isPaid ? (
                        <Badge variant="secondary">{order.paidAt?.substring(0, 10)}</Badge>
                      ) : (
                        <Badge variant="destructive">Not paid</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {order.isDelivered ? (
                        <Badge variant="secondary">{order.deliveredAt?.substring(0, 10)}</Badge>
                      ) : (
                        <Badge variant="outline">Not delivered</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="outline" size="sm">
                        <Link to={`/orders/${order._id}`}>Details</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ProfileScreen
