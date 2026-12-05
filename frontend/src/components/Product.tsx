import React from 'react'
import { Link } from 'react-router-dom'

import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { ProductDTO } from '../types'
import { formatPrice } from '../utils/prices'
import Rating from './Rating'

interface ProductProps {
  product: ProductDTO
  /** grid: a card for the product grid; list: a row with the image beside the details */
  layout?: 'grid' | 'list'
}

const Product = ({ product, layout = 'grid' }: ProductProps) => {
  const to = `/products/${product._id}`
  const list = layout === 'list'
  return (
    <Card
      className={cn(
        'group h-full gap-0 overflow-hidden py-0 transition hover:-translate-y-0.5 hover:shadow-md',
        list && 'flex-row'
      )}
    >
      {/* The name below is the link for keyboards and screen readers */}
      <Link
        to={to}
        tabIndex={-1}
        aria-hidden="true"
        className={cn('block overflow-hidden bg-white', list && 'w-32 shrink-0 sm:w-48')}
      >
        <img
          src={product.image}
          alt=""
          className={cn(
            'w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]',
            list ? 'aspect-[4/3] h-full' : 'aspect-[4/3]'
          )}
        />
      </Link>
      <div className={cn('flex flex-1 flex-col gap-2 p-4', list && 'min-w-0 justify-center')}>
        <Link
          to={to}
          className="font-medium text-foreground no-underline hover:text-foreground hover:underline"
        >
          <span data-testid="product-name" className="line-clamp-2">
            {product.name}
          </span>
        </Link>
        <Rating value={product.rating} text={`${product.numReviews} reviews`} />
        {list && (
          <p className="m-0 line-clamp-2 hidden text-sm text-muted-foreground sm:block">
            {product.description}
          </p>
        )}
        <p className={cn('m-0 pt-1 text-xl font-semibold tabular-nums', !list && 'mt-auto')}>
          ${formatPrice(product.price)}
        </p>
      </div>
    </Card>
  )
}

export default Product
