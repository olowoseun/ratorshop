import React, { useEffect } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { pageTitle } from '@/lib/typography'

import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { addToCart, removeFromCart } from '../redux/slices/cartSlice'
import Message from '../components/Message'
import { formatPrice } from '../utils/prices'

const CartScreen = () => {
  const navigate = useNavigate()
  const { id: productId } = useParams()
  const [searchParams] = useSearchParams()
  const qty = Number(searchParams.get('qty')) || 1

  const dispatch = useAppDispatch()
  const cart = useAppSelector((state) => state.cart)
  const { cartItems } = cart

  useEffect(() => {
    if (productId) {
      void dispatch(addToCart(productId, qty))
    }
  }, [dispatch, productId, qty])

  const removeFromCartHandler = (id: string) => {
    dispatch(removeFromCart(id))
  }

  const checkoutHandler = () => {
    navigate('/signin?redirect=shipping')
  }

  const itemCount = cartItems.reduce((acc, item) => acc + item.qty, 0)
  const subtotal = cartItems.reduce((acc, item) => acc + item.qty * item.price, 0)

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="min-w-0">
        <h1 className={`${pageTitle} mb-6`}>Cart</h1>
        {cartItems.length === 0 ? (
          <Message>
            Your cart is empty. <Link to="/">Go back</Link>
          </Message>
        ) : (
          <Card className="py-0">
            <ul className="m-0 list-none divide-y p-0">
              {cartItems.map((item) => {
                const qtyId = `qty-${item.product}`
                return (
                  <li key={item.product} className="flex flex-wrap items-center gap-4 p-4">
                    <img
                      src={item.image}
                      alt=""
                      className="size-16 shrink-0 rounded-lg border bg-white object-cover sm:size-20"
                    />
                    <div className="min-w-0 flex-1 basis-40">
                      <Link
                        to={`/products/${item.product}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="m-0 mt-1 text-sm text-muted-foreground tabular-nums">
                        ${formatPrice(item.price)}
                      </p>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                      <Label htmlFor={qtyId} className="sr-only">
                        Quantity of {item.name}
                      </Label>
                      <NativeSelect
                        id={qtyId}
                        className="w-20"
                        value={item.qty}
                        onChange={(e) =>
                          void dispatch(addToCart(item.product, Number(e.target.value)))
                        }
                      >
                        {[...Array(item.countInStock).keys()].map((x) => (
                          <option key={x + 1} value={x + 1}>
                            {x + 1}
                          </option>
                        ))}
                      </NativeSelect>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCartHandler(item.product)}
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          </Card>
        )}
      </section>

      <Card className="gap-4 self-start lg:sticky lg:top-24">
        <CardContent className="grid gap-4">
          <h2 className="m-0 p-0 text-lg font-semibold">Subtotal ({itemCount}) items</h2>
          <p className="m-0 text-2xl font-semibold tabular-nums">${subtotal.toFixed(2)}</p>
          <Button
            type="button"
            size="lg"
            className="w-full"
            disabled={cartItems.length === 0}
            onClick={checkoutHandler}
          >
            Proceed to checkout
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

export default CartScreen
