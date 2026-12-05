import React, { useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Autoplay from 'embla-carousel-autoplay'
import { ArrowRight } from 'lucide-react'

import { Button } from '@/components/ui/button'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  useCarousel,
} from '@/components/ui/carousel'
import { Skeleton } from '@/components/ui/skeleton'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { loadTopRatedProducts } from '../redux/slices/productSlices'
import type { ProductDTO } from '../types'
import { formatPrice } from '../utils/prices'
import Message from './Message'

const Slide = ({ product, index }: { product: ProductDTO; index: number }) => {
  const { selectedIndex } = useCarousel()
  // Slides out of view are hidden from screen readers and skipped by Tab
  const hidden = index !== selectedIndex
  return (
    <CarouselItem aria-hidden={hidden || undefined}>
      <div className="grid items-center gap-6 px-6 py-8 sm:px-12 md:grid-cols-2 md:gap-10 md:px-16 md:py-10">
        <div className="order-2 text-center md:order-1 md:text-left">
          <p className="m-0 text-sm font-medium text-neutral-400">Top rated</p>
          <h2 className="m-0 mt-2 p-0 text-2xl font-semibold tracking-tight text-white sm:text-3xl lg:text-4xl">
            {product.name}
          </h2>
          <p className="m-0 mt-3 text-xl text-neutral-300 tabular-nums">
            ${formatPrice(product.price)}
          </p>
          <Button asChild variant="secondary" className="mt-6" tabIndex={hidden ? -1 : undefined}>
            <Link to={`/products/${product._id}`}>
              View product
              <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="order-1 flex justify-center md:order-2">
          <img
            src={product.image}
            alt=""
            className="aspect-[4/3] w-full max-w-xs rounded-xl bg-white object-cover shadow-lg sm:max-w-sm"
          />
        </div>
      </div>
    </CarouselItem>
  )
}

/** A full-width banner of the top-rated products */
const ProductCarousel = () => {
  const dispatch = useAppDispatch()
  const { loading, error, products = [] } = useAppSelector((state) => state.topRatedProduct)

  useEffect(() => {
    void dispatch(loadTopRatedProducts())
  }, [dispatch])

  // Turns itself, except for people who asked for less motion
  const plugins = useMemo(
    () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? []
        : [Autoplay({ delay: 5000, stopOnMouseEnter: true, stopOnFocusIn: true })],
    [],
  )

  if (loading) return <Skeleton className="h-[26rem] w-full rounded-2xl md:h-80" />
  if (error) return <Message variant="danger">{error}</Message>
  if (products.length === 0) return null

  return (
    <Carousel
      opts={{ loop: true }}
      plugins={plugins}
      aria-label="Top rated products"
      className="overflow-hidden rounded-2xl bg-neutral-900"
    >
      <CarouselContent>
        {products.map((product, index) => (
          <Slide key={product._id} product={product} index={index} />
        ))}
      </CarouselContent>
      <CarouselPrevious className="left-3 hidden border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white sm:inline-flex" />
      <CarouselNext className="right-3 hidden border-white/20 bg-white/10 text-white hover:bg-white/20 hover:text-white sm:inline-flex" />
    </Carousel>
  )
}

export default ProductCarousel
