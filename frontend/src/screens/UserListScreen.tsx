import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Table } from 'react-bootstrap'
import { LinkContainer } from 'react-router-bootstrap'
import Message from '../components/Message'
import Loader from '../components/Loader'

import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { listUsers, deleteUser } from '../redux/slices/userSlices'

const UserListScreen = () => {
  const navigate = useNavigate()
  const dispatch = useAppDispatch()

  const userList = useAppSelector((state) => state.userList)
  const { loading, error, users = [] } = userList

  const userDelete = useAppSelector((state) => state.userDelete)
  const { success: successDelete } = userDelete

  const userSignin = useAppSelector((state) => state.userSignin)
  const { userInfo } = userSignin

  useEffect(() => {
    // An effect may only return a cleanup function, so don't return dispatch()'s promise
    if (userInfo?.isAdmin) {
      void dispatch(listUsers())
    } else {
      navigate('/signin')
    }
  }, [dispatch, navigate, successDelete, userInfo])

  const deleteHandler = (id: string) => {
    if (window.confirm('Are you sure?')) void dispatch(deleteUser(id))
  }

  return (
    <>
      <h1>Users</h1>
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : (
        <Table striped bordered hover responsive className="table-sm">
          <thead>
            <tr>
              <th>ID</th>
              <th>NAME</th>
              <th>EMAIL</th>
              <th>ADMIN</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user._id}</td>
                <td>{user.name}</td>
                <td>
                  <a href={`mailto:${user.email}`}>{user.email}</a>
                </td>
                <td>
                  {user.isAdmin ? (
                    <i className="fas fa-check" style={{ color: 'green' }}></i>
                  ) : (
                    <i className="fas fa-times" style={{ color: 'red' }}></i>
                  )}
                </td>
                <td>
                  <LinkContainer to={`/admin/users/${user._id}/edit`}>
                    <Button variant="dark" className="btn-sm">
                      <i className="fas fa-edit"></i>
                    </Button>
                  </LinkContainer>
                  <Button
                    variant="danger"
                    className="btn-sm"
                    onClick={() => deleteHandler(user._id)}
                  >
                    <i className="fas fa-trash"></i>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  )
}

export default UserListScreen
