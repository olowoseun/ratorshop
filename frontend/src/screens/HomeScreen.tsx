import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Columns3, Columns4, Rows3, SlidersHorizontal } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { NativeSelect } from '@/components/ui/native-select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useIsMobile } from '@/hooks/use-mobile'
import { cn } from '@/lib/utils'
import { pageTitle } from '@/lib/typography'
import Loader from '../components/Loader'
import Message from '../components/Message'
import Meta from '../components/Meta'
import Paginate from '../components/Paginate'
import Product from '../components/Product'
import ProductCarousel from '../components/ProductCarousel'
import ProductFilters from '../components/ProductFilters'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { loadProducts } from '../redux/slices/productSlices'
import type { ProductSort } from '../types'
import { SORT_OPTIONS, toSearchParams } from '../utils/productFilters'
import { useProductFilters } from '../utils/useProductFilters'

type ProductLayout = 'list' | '3' | '4'

const LAYOUT_KEY = 'productLayout'

/** The grid at each layout. Phones and tablets get fewer columns whatever is chosen. */
const GRID_CLASSES: Record<ProductLayout, string> = {
  list: 'grid-cols-1 gap-3',
  '3': 'grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3',
  '4': 'grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
}

const isProductLayout = (value: string | null): value is ProductLayout =>
  value === 'list' || value === '3' || value === '4'

/** The chosen layout, remembered on this device (a display choice, so not in the URL) */
const useProductLayout = () => {
  const [layout, setLayout] = useState<ProductLayout>(() => {
    const saved = localStorage.getItem(LAYOUT_KEY)
    return isProductLayout(saved) ? saved : '4'
  })
  const choose = (value: string) => {
    // Clicking the chosen button again sends '': keep the current layout
    if (!isProductLayout(value)) return
    setLayout(value)
    localStorage.setItem(LAYOUT_KEY, value)
  }
  return [layout, choose] as const
}

const HomeScreen = () => {
  const [layout, setLayout] = useProductLayout()
  const { filters, setFilters, clearFilters, activeFilterCount } = useProductFilters()
  const { keyword } = filters
  const narrowed = Boolean(keyword) || activeFilterCount > 0

  // On phones the filters open in a sheet; from the md breakpoint they sit beside the list.
  // Only one of the two is rendered, so the page never has two sets of filters.
  const isMobile = useIsMobile()

  const dispatch = useAppDispatch()
  const {
    loading,
    error,
    products = [],
    pages,
    page,
    count,
  } = useAppSelector((state) => state.productList)

  // Refetch when the query changes, not each time the URL object is rebuilt
  const queryKey = toSearchParams(filters).toString()
  useEffect(() => {
    void dispatch(loadProducts(filters))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- queryKey stands for filters
  }, [dispatch, queryKey])

  return (
    <>
      <Meta />
      {narrowed ? (
        <Button asChild variant="outline" size="sm">
          <Link to="/">
            <ArrowLeft />
            Go back
          </Link>
        </Button>
      ) : (
        <ProductCarousel />
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3">
        {/* Only a search shows a title; otherwise the heading is for screen readers */}
        <h1 className={keyword ? `${pageTitle} mr-auto w-full sm:w-auto` : 'sr-only'}>
          {keyword ? `Results for “${keyword}”` : 'Products'}
        </h1>
        {isMobile && (
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <SlidersHorizontal />
                Filters{activeFilterCount > 0 && ` (${String(activeFilterCount)})`}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto">
              <SheetHeader className="sr-only">
                <SheetTitle>Product filters</SheetTitle>
                <SheetDescription>Narrow down the product list</SheetDescription>
              </SheetHeader>
              <div className="px-4 pt-4 pb-8">
                <ProductFilters />
              </div>
            </SheetContent>
          </Sheet>
        )}
        <ToggleGroup
          type="single"
          aria-label="Product layout"
          value={layout}
          onValueChange={setLayout}
          className="ml-auto hidden lg:flex"
        >
          <ToggleGroupItem value="list" aria-label="List view" title="List view">
            <Rows3 />
          </ToggleGroupItem>
          <ToggleGroupItem value="3" aria-label="3 columns" title="3 columns">
            <Columns3 />
          </ToggleGroupItem>
          <ToggleGroupItem value="4" aria-label="4 columns" title="4 columns">
            <Columns4 />
          </ToggleGroupItem>
        </ToggleGroup>
        <div className={cn('ml-auto flex items-center gap-2', keyword ? 'sm:ml-0' : 'lg:ml-0')}>
          <Label htmlFor="sort" className="whitespace-nowrap text-muted-foreground">
            Sort by
          </Label>
          <NativeSelect
            id="sort"
            className="w-48"
            value={filters.sort ?? ''}
            onChange={(e) => {
              setFilters({ sort: (e.target.value || undefined) as ProductSort | undefined })
            }}
          >
            <option value="">Default</option>
            {SORT_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </div>
      </div>

      <div className="mt-6 grid gap-8 md:grid-cols-[220px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)]">
        {!isMobile && (
          <div className="self-start md:sticky md:top-24">
            <ProductFilters />
          </div>
        )}
        <section aria-label="Product list" className="min-w-0">
          {loading ? (
            <Loader />
          ) : error ? (
            <Message variant="danger">{error}</Message>
          ) : products.length === 0 ? (
            <Message variant="info">
              {activeFilterCount > 0 ? (
                <>
                  No products match these filters.{' '}
                  <Button variant="link" className="h-auto p-0 align-baseline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </>
              ) : (
                'No products found.'
              )}
            </Message>
          ) : (
            <>
              <p className="m-0 mb-4 text-sm text-muted-foreground" aria-live="polite">
                {count === 1 ? '1 product' : `${String(count ?? products.length)} products`}
              </p>
              <ul className={cn('m-0 grid list-none p-0', GRID_CLASSES[layout])}>
                {products.map((product) => (
                  <li key={product._id}>
                    <Product product={product} layout={layout === 'list' ? 'list' : 'grid'} />
                  </li>
                ))}
              </ul>
              <Paginate pages={pages} page={page} />
            </>
          )}
        </section>
      </div>
    </>
  )
}

export default HomeScreen
