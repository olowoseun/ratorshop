import React, { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useRequiredParam } from '../utils/useRequiredParam'
import { ArrowLeft } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'
import { pageTitle, sectionTitle } from '@/lib/typography'
import Rating from '../components/Rating'
import {
  createProductReview,
  getProductDetails,
  productCreateReviewReset,
} from '../redux/slices/productSlices'
import Loader from '../components/Loader'
import Message from '../components/Message'
import Meta from '../components/Meta'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { formatPrice } from '../utils/prices'

const ProductScreen = () => {
  const navigate = useNavigate()
  const productId = useRequiredParam('id')
  const [qty, setQty] = useState(1)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')

  const dispatch = useAppDispatch()

  const productDetails = useAppSelector((state) => state.productDetails)
  const { loading, error, product } = productDetails

  const userSignin = useAppSelector((state) => state.userSignin)
  const { userInfo } = userSignin

  const productCreateReview = useAppSelector((state) => state.productCreateReview)
  const { error: errorProductReview, success: successProductReview } = productCreateReview

  useEffect(() => {
    if (successProductReview) {
      alert('Review submitted')
      setRating(0)
      setComment('')
      dispatch(productCreateReviewReset())
    }
    void dispatch(getProductDetails(productId))
  }, [dispatch, productId, successProductReview])

  const addToCartHandler = () => {
    navigate(`/cart/${productId}?qty=${qty}`)
  }

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void dispatch(createProductReview({ productId, review: { rating, comment } }))
  }

  return (
    <>
      <Button asChild variant="outline" size="sm" className="mb-6">
        <Link to="/">
          <ArrowLeft />
          Go back
        </Link>
      </Button>
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : !product ? null : (
        <>
          <Meta title={product.name} />
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="overflow-hidden rounded-2xl border bg-white">
              <img
                src={product.image}
                alt={product.name}
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <div className="flex flex-col gap-6">
              <div className="grid gap-3">
                <h1 className={pageTitle}>{product.name}</h1>
                <Rating value={product.rating} text={`${product.numReviews} reviews`} />
                <p className="m-0 text-3xl font-semibold text-foreground tabular-nums">
                  ${formatPrice(product.price)}
                </p>
              </div>
              <p className="m-0 leading-relaxed text-muted-foreground">{product.description}</p>

              <Card className="gap-4 py-5">
                <CardContent className="grid gap-4 px-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Status</span>
                    {product.countInStock > 0 ? (
                      <Badge variant="secondary">In stock</Badge>
                    ) : (
                      <Badge variant="destructive">Out of stock</Badge>
                    )}
                  </div>
                  {product.countInStock > 0 && (
                    <div className="flex items-center justify-between gap-4">
                      <Label htmlFor="qty" className="text-muted-foreground">
                        Quantity
                      </Label>
                      <NativeSelect
                        id="qty"
                        className="w-24"
                        value={qty}
                        onChange={(e) => setQty(Number(e.target.value))}
                      >
                        {[...Array(product.countInStock).keys()].map((x) => (
                          <option key={x + 1} value={x + 1}>
                            {x + 1}
                          </option>
                        ))}
                      </NativeSelect>
                    </div>
                  )}
                  <Button
                    size="lg"
                    className="w-full"
                    type="button"
                    onClick={addToCartHandler}
                    disabled={product.countInStock === 0}
                  >
                    Add to Cart
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="mt-12 grid gap-8 lg:grid-cols-2 lg:gap-12">
            <section aria-labelledby="reviews-heading">
              <h2 id="reviews-heading" className={sectionTitle}>
                Reviews
              </h2>
              <div className="mt-4">
                {product.reviews.length === 0 ? (
                  <Message>No reviews</Message>
                ) : (
                  <ul className="m-0 list-none divide-y p-0">
                    {product.reviews.map((review) => (
                      <li key={review._id} className="grid gap-1.5 py-4 first:pt-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <strong className="font-medium">{review.name}</strong>
                          <time
                            className="text-xs text-muted-foreground"
                            dateTime={review.createdAt}
                          >
                            {review.createdAt.substring(0, 10)}
                          </time>
                        </div>
                        <Rating value={review.rating} />
                        <p className="m-0 text-sm leading-relaxed">{review.comment}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <Card className="gap-4 self-start">
              <CardHeader>
                <CardTitle>
                  <h2 className={sectionTitle}>Write a customer review</h2>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {errorProductReview && <Message variant="danger">{errorProductReview}</Message>}
                {userInfo ? (
                  <form onSubmit={submitHandler} className="m-0 grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="rating">Rating</Label>
                      <NativeSelect
                        id="rating"
                        value={rating}
                        onChange={(e) => setRating(Number(e.target.value))}
                      >
                        <option value="">Select...</option>
                        <option value="1">1 - Poor</option>
                        <option value="2">2 - Fair</option>
                        <option value="3">3 - Good</option>
                        <option value="4">4 - Very good</option>
                        <option value="5">5 - Excellent</option>
                      </NativeSelect>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="comment">Comment</Label>
                      <Textarea
                        id="comment"
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                      />
                    </div>
                    <Button type="submit" className="justify-self-start">
                      Submit
                    </Button>
                  </form>
                ) : (
                  <Message>
                    Please <Link to="/signin">sign in</Link> to write a review
                  </Message>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  )
}

export default ProductScreen
