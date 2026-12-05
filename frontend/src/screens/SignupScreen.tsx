import React, { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { pageTitle } from '@/lib/typography'
import Field from '../components/Field'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { signup } from '../redux/slices/userSlices'
import FormContainer from '../components/FormContainer'
import Message from '../components/Message'
import Loader from '../components/Loader'

const SignupScreen = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [message, setMessage] = useState<string | null>(null)

  const dispatch = useAppDispatch()
  const userSignup = useAppSelector((state) => state.userSignup)
  const { loading, error, userInfo } = userSignup

  // ?redirect=shipping means /shipping. Router 6 would resolve a bare 'shipping' against the
  // current route (/signin/shipping), so make the path absolute.
  const redirect = `/${(searchParams.get('redirect') || '').replace(/^\/+/, '')}`

  useEffect(() => {
    if (userInfo) {
      navigate(redirect)
    }
  }, [navigate, userInfo, redirect])

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (password !== confirmPassword) {
      setMessage('Passwords do not match')
      return
    }
    void dispatch(signup({ name, email, password }))
  }

  return (
    <FormContainer>
      <h1 className={pageTitle}>Sign up</h1>
      <p className="m-0 mt-1 mb-6 text-sm text-muted-foreground">Create your Rator Shop account.</p>
      {message && <Message variant="danger">{message}</Message>}
      {error && <Message variant="danger">{error}</Message>}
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
          placeholder="Enter password"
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
          Sign up
        </Button>
      </form>
      <p className="m-0 mt-6 text-center text-sm text-muted-foreground">
        Have an account?{' '}
        <Link
          to={redirect ? `/signin?redirect=${redirect}` : '/signin'}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </FormContainer>
  )
}

export default SignupScreen
