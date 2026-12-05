import React, { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { pageTitle } from '@/lib/typography'
import Field from '../components/Field'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { signin } from '../redux/slices/userSlices'
import FormContainer from '../components/FormContainer'
import Message from '../components/Message'
import Loader from '../components/Loader'

const SigninScreen = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const dispatch = useAppDispatch()
  const userSignin = useAppSelector((state) => state.userSignin)
  const { loading, error, userInfo } = userSignin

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
    void dispatch(signin({ email, password }))
  }

  return (
    <FormContainer>
      <h1 className={pageTitle}>Sign in</h1>
      <p className="m-0 mt-1 mb-6 text-sm text-muted-foreground">Welcome back to Rator Shop.</p>
      {error && <Message variant="danger">{error}</Message>}
      {loading && <Loader />}
      <form onSubmit={submitHandler} className="m-0 grid gap-4">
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
          autoComplete="current-password"
          placeholder="Enter password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <Button type="submit" className="mt-2 w-full">
          Sign in
        </Button>
      </form>
      <p className="m-0 mt-6 text-center text-sm text-muted-foreground">
        New customer?{' '}
        <Link
          to={redirect ? `/signup?redirect=${redirect}` : '/register'}
          className="font-medium text-foreground underline underline-offset-4"
        >
          Register
        </Link>
      </p>
    </FormContainer>
  )
}

export default SigninScreen
