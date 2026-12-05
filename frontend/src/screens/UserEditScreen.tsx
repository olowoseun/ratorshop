import React, { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import PageHeader from '../components/admin/PageHeader'
import Field from '../components/Field'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { getUserDetails, updateUser, userUpdateReset } from '../redux/slices/userSlices'
import Message from '../components/Message'
import Loader from '../components/Loader'
import { useRequiredParam } from '../utils/useRequiredParam'

const UserEditScreen = () => {
  const navigate = useNavigate()
  const userId = useRequiredParam('id')

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [isAdmin, setIsAdmin] = useState(false)

  const dispatch = useAppDispatch()

  const userDetails = useAppSelector((state) => state.userDetails)
  const { loading, error, user } = userDetails

  const userUpdate = useAppSelector((state) => state.userUpdate)
  const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = userUpdate

  useEffect(() => {
    if (successUpdate) {
      dispatch(userUpdateReset())
      navigate('/admin/users')
    } else {
      if (!user || user._id !== userId) {
        void dispatch(getUserDetails(userId))
        return
      }

      // Fill the form only once this user is loaded
      setName(user.name)
      setEmail(user.email)
      setIsAdmin(user.isAdmin)
    }
  }, [dispatch, navigate, successUpdate, user, userId])

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void dispatch(updateUser({ _id: userId, name, email, isAdmin }))
  }

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="-ml-2 mb-4">
        <Link to="/admin/users">
          <ArrowLeft />
          Back to users
        </Link>
      </Button>
      <PageHeader title="Edit user" />
      <Card className="max-w-xl">
        <CardContent>
          {loadingUpdate && <Loader />}
          {errorUpdate && <Message variant="danger">{errorUpdate}</Message>}
          {loading ? (
            <Loader />
          ) : error ? (
            <Message variant="danger">{error}</Message>
          ) : (
            <form onSubmit={submitHandler} className="m-0 grid gap-4">
              <Field
                id="name"
                label="Name"
                placeholder="Enter name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Field
                id="email"
                label="Email address"
                type="email"
                placeholder="Enter email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <div className="flex items-start gap-3 rounded-lg border p-4">
                <Checkbox
                  id="isAdmin"
                  checked={isAdmin}
                  onCheckedChange={(checked) => setIsAdmin(checked === true)}
                />
                <div className="grid gap-1.5">
                  <Label htmlFor="isAdmin">Is admin</Label>
                  <p className="m-0 text-sm text-muted-foreground">
                    Admins can manage users, products and orders.
                  </p>
                </div>
              </div>
              <Button type="submit" className="mt-2 justify-self-start">
                Update
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </>
  )
}

export default UserEditScreen
