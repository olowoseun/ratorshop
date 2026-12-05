import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'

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
import { deleteUser, listUsers } from '../redux/slices/userSlices'

// AdminLayout lets only admins in
const UserListScreen = () => {
  const dispatch = useAppDispatch()
  const { loading, error, users = [] } = useAppSelector((state) => state.userList)
  const { success: successDelete } = useAppSelector((state) => state.userDelete)

  useEffect(() => {
    // An effect may only return a cleanup function, so don't return dispatch()'s promise
    void dispatch(listUsers())
  }, [dispatch, successDelete])

  const deleteHandler = (id: string, name: string) => {
    if (window.confirm(`Delete ${name}? This can't be undone.`)) void dispatch(deleteUser(id))
  }

  return (
    <>
      <PageHeader title="Users" description="Everyone with an account, and who can manage the shop." />
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden xl:table-cell">ID</TableHead>
                <TableHead className="pr-4">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user._id}>
                  <TableCell className="pl-4 font-medium">{user.name}</TableCell>
                  <TableCell>
                    <a
                      href={`mailto:${user.email}`}
                      className="text-foreground underline-offset-4 hover:underline"
                    >
                      {user.email}
                    </a>
                  </TableCell>
                  <TableCell>
                    {user.isAdmin ? (
                      <Badge>Admin</Badge>
                    ) : (
                      <Badge variant="outline">Customer</Badge>
                    )}
                  </TableCell>
                  <TableCell className="hidden font-mono text-xs text-muted-foreground xl:table-cell">
                    {user._id}
                  </TableCell>
                  <TableCell className="pr-4">
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon">
                        <Link to={`/admin/users/${user._id}/edit`} aria-label={`Edit ${user.name}`}>
                          <Pencil />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                        aria-label={`Delete ${user.name}`}
                        onClick={() => deleteHandler(user._id, user.name)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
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

export default UserListScreen
