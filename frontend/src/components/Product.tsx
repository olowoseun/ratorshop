import React from 'react'
import { Link } from 'react-router-dom'

import { Card } from '@/components/ui/card'
import type { ProductDTO } from '../types'
import { formatPrice } from '../utils/prices'
import Rating from './Rating'

const Product = ({ product }: { product: ProductDTO }) => {
  const to = `/products/${product._id}`
  return (
    <Card className="group h-full gap-0 overflow-hidden py-0 transition hover:-translate-y-0.5 hover:shadow-md">
      {/* The name below is the link for keyboards and screen readers */}
      <Link to={to} tabIndex={-1} aria-hidden="true" className="block overflow-hidden bg-white">
        <img
          src={product.image}
          alt=""
          className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Link
          to={to}
          className="font-medium text-foreground no-underline hover:text-foreground hover:underline"
        >
          <span data-testid="product-name" className="line-clamp-2">
            {product.name}
          </span>
        </Link>
        <Rating value={product.rating} text={`${product.numReviews} reviews`} />
        <p className="m-0 mt-auto pt-1 text-xl font-semibold tabular-nums">
          ${formatPrice(product.price)}
        </p>
      </div>
    </Card>
  )
}

export default Product
