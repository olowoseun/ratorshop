import React, { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Carousel, Image } from 'react-bootstrap'

import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { loadTopRatedProducts } from '../redux/slices/productSlices'
import { formatPrice } from '../utils/prices'
import Loader from './Loader'
import Message from './Message'

const ProductCarousel = () => {
  const dispatch = useAppDispatch()
  const { loading, error, products = [] } = useAppSelector((state) => state.topRatedProduct)

  useEffect(() => {
    void dispatch(loadTopRatedProducts())
  }, [dispatch])

  if (loading) return <Loader />
  if (error) return <Message variant="danger">{error}</Message>

  return (
    <Carousel pause="hover" className="bg-dark">
      {products.map((product) => (
        <Carousel.Item key={product._id}>
          <Link to={`/products/${product._id}`}>
            <Image src={product.image} alt={product.name} fluid />
            <Carousel.Caption className="carousel-caption">
              <h2>
                {product.name} (${formatPrice(product.price)})
              </h2>
            </Carousel.Caption>
          </Link>
        </Carousel.Item>
      ))}
    </Carousel>
  )
}

export default ProductCarousel
