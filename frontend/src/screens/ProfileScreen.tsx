import React, { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Form, Row, Col, Table } from 'react-bootstrap'
import { LinkContainer } from 'react-router-bootstrap'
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
    <Row>
      <Col md={3}>
        <h2>User profile</h2>
        {message && <Message variant="danger">{message}</Message>}
        {error && <Message variant="danger">{error}</Message>}
        {updateError && <Message variant="danger">{updateError}</Message>}
        {updated && <Message variant="success">Profile updated</Message>}
        {loading && <Loader />}
        <Form onSubmit={submitHandler}>
          <Form.Group controlId="name">
            <Form.Label>Name</Form.Label>
            <Form.Control
              type="text"
              placeholder="Enter name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            ></Form.Control>
          </Form.Group>
          <Form.Group controlId="email">
            <Form.Label>Email address</Form.Label>
            <Form.Control
              type="email"
              placeholder="Enter email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            ></Form.Control>
          </Form.Group>
          <Form.Group controlId="password">
            <Form.Label>Password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            ></Form.Control>
          </Form.Group>
          <Form.Group controlId="confirmPassword">
            <Form.Label>Confirm password</Form.Label>
            <Form.Control
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            ></Form.Control>
          </Form.Group>
          <Button type="submit" variant="primary">
            Update
          </Button>
        </Form>
      </Col>
      <Col md={9}>
        <h2>My orders</h2>
        {loadingOrders ? (
          <Loader />
        ) : errorOrders ? (
          <Message variant="danger">{errorOrders}</Message>
        ) : (
          <Table striped bordered hover responsive className="table-sm">
            <thead>
              <tr>
                <th>ID</th>
                <th>DATE</th>
                <th>TOTAL</th>
                <th>PAID</th>
                <th>DELIVERED</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>{order._id}</td>
                  <td>{order.createdAt.substring(0, 10)}</td>
                  <td>{formatPrice(order.totalPrice)}</td>
                  <td>
                    {order.isPaid ? (
                      order.paidAt?.substring(0, 10)
                    ) : (
                      <i className="fas fa-times" style={{ color: 'red' }}></i>
                    )}
                  </td>
                  <td>
                    {order.isDelivered ? (
                      order.deliveredAt?.substring(0, 10)
                    ) : (
                      <i className="fas fa-times" style={{ color: 'red' }}></i>
                    )}
                  </td>
                  <td>
                    <LinkContainer to={`/orders/${order._id}`}>
                      <Button variant="dark" className="btn-sm">
                        Details
                      </Button>
                    </LinkContainer>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Col>
    </Row>
  )
}

export default ProfileScreen
