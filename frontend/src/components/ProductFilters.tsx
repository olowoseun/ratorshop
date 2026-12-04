import React, { useEffect, useState, type FormEvent } from 'react'
import { Button, Col, Form } from 'react-bootstrap'

import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { loadFilterOptions } from '../redux/slices/productSlices'
import { formatPrice } from '../utils/prices'
import { useProductFilters } from '../utils/useProductFilters'
import Message from './Message'
import Rating from './Rating'

const RATING_CHOICES = [4, 3, 2]

/** Adds `value` to the list, or removes it if present; undefined when the list ends up empty */
const toggle = (list: string[] | undefined, value: string): string[] | undefined => {
  const next = list?.includes(value) ? list.filter((v) => v !== value) : [...(list ?? []), value]
  return next.length ? next : undefined
}

/** Offered values plus any selected ones the catalogue no longer has, so they can be unticked */
const withSelected = (offered: string[] = [], selected: string[] = []) => [
  ...offered,
  ...selected.filter((value) => !offered.includes(value)),
]

const toPrice = (text: string): number | undefined => (text.trim() ? Number(text) : undefined)

interface CheckListProps {
  legend: string
  name: string
  values: string[]
  selected: string[] | undefined
  onToggle: (value: string) => void
}

const CheckList = ({ legend, name, values, selected, onToggle }: CheckListProps) => (
  <fieldset className="mb-4">
    <legend className="h6">{legend}</legend>
    {values.map((value) => (
      <Form.Check
        key={value}
        type="checkbox"
        id={`${name}-${value}`}
        label={value}
        checked={selected?.includes(value) ?? false}
        onChange={() => {
          onToggle(value)
        }}
      />
    ))}
  </fieldset>
)

/** The shop's product filters. Every change updates the URL, which reloads the list. */
const ProductFilters = () => {
  const dispatch = useAppDispatch()
  const { options, error } = useAppSelector((state) => state.productFilterOptions)
  const { filters, setFilters, clearFilters, activeFilterCount } = useProductFilters()

  useEffect(() => {
    if (!options) void dispatch(loadFilterOptions())
  }, [dispatch, options])

  // The price inputs apply on submit, so typing doesn't reload the list on every keystroke
  const [minPrice, setMinPrice] = useState('')
  const [maxPrice, setMaxPrice] = useState('')
  const [priceError, setPriceError] = useState<string | null>(null)
  useEffect(() => {
    setMinPrice(filters.minPrice === undefined ? '' : String(filters.minPrice))
    setMaxPrice(filters.maxPrice === undefined ? '' : String(filters.maxPrice))
  }, [filters.minPrice, filters.maxPrice])

  const applyPrice = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const min = toPrice(minPrice)
    const max = toPrice(maxPrice)
    if (min !== undefined && max !== undefined && min > max) {
      setPriceError('The minimum price must not be more than the maximum.')
      return
    }
    setPriceError(null)
    setFilters({ minPrice: min, maxPrice: max })
  }

  return (
    <aside aria-label="Product filters">
      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 className="h5 mb-0 py-0">Filters</h2>
        {activeFilterCount > 0 && (
          <Button variant="link" size="sm" className="p-0" onClick={clearFilters}>
            Clear all
          </Button>
        )}
      </div>

      {error && <Message variant="danger">{error}</Message>}

      <CheckList
        legend="Category"
        name="category"
        values={withSelected(options?.categories, filters.category)}
        selected={filters.category}
        onToggle={(value) => {
          setFilters({ category: toggle(filters.category, value) })
        }}
      />
      <CheckList
        legend="Brand"
        name="brand"
        values={withSelected(options?.brands, filters.brand)}
        selected={filters.brand}
        onToggle={(value) => {
          setFilters({ brand: toggle(filters.brand, value) })
        }}
      />

      <Form onSubmit={applyPrice} className="mb-4">
        <fieldset>
          <legend className="h6">Price</legend>
          <Form.Row>
            <Col>
              <Form.Label htmlFor="price-min" srOnly>
                Minimum price
              </Form.Label>
              <Form.Control
                id="price-min"
                type="number"
                min={0}
                step="0.01"
                size="sm"
                placeholder={options ? `$${formatPrice(options.price.min)}` : 'Min'}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </Col>
            <Col>
              <Form.Label htmlFor="price-max" srOnly>
                Maximum price
              </Form.Label>
              <Form.Control
                id="price-max"
                type="number"
                min={0}
                step="0.01"
                size="sm"
                placeholder={options ? `$${formatPrice(options.price.max)}` : 'Max'}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </Col>
          </Form.Row>
          {priceError && <div className="text-danger small mt-1">{priceError}</div>}
          <Button type="submit" variant="outline-dark" size="sm" className="mt-2">
            Apply price
          </Button>
        </fieldset>
      </Form>

      <fieldset className="mb-4">
        <legend className="h6">Customer rating</legend>
        <Form.Check
          type="radio"
          id="rating-any"
          name="rating"
          label="Any rating"
          checked={filters.rating === undefined}
          onChange={() => {
            setFilters({ rating: undefined })
          }}
        />
        {RATING_CHOICES.map((value) => (
          <Form.Check key={value} type="radio" id={`rating-${String(value)}`}>
            <Form.Check.Input
              type="radio"
              name="rating"
              checked={filters.rating === value}
              onChange={() => {
                setFilters({ rating: value })
              }}
            />
            <Form.Check.Label>
              <span className="d-inline-flex align-items-center" aria-hidden="true">
                <Rating value={value} /> <span className="ml-1">&amp; up</span>
              </span>
              <span className="sr-only">{value} stars and up</span>
            </Form.Check.Label>
          </Form.Check>
        ))}
      </fieldset>

      <fieldset className="mb-4">
        <legend className="h6">Availability</legend>
        <Form.Check
          type="switch"
          id="in-stock"
          label="In stock only"
          checked={filters.inStock ?? false}
          onChange={(e) => {
            setFilters({ inStock: e.target.checked || undefined })
          }}
        />
      </fieldset>
    </aside>
  )
}

export default ProductFilters
