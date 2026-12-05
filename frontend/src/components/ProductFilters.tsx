import React, { useEffect, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Switch } from '@/components/ui/switch'

import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { loadFilterOptions } from '../redux/slices/productSlices'
import type { FilterOptionCount } from '../types'
import { formatPrice } from '../utils/prices'
import { toSearchParams } from '../utils/productFilters'
import { useProductFilters } from '../utils/useProductFilters'
import Message from './Message'
import Rating from './Rating'

/** Adds `value` to the list, or removes it if present; undefined when the list ends up empty */
const toggle = (list: string[] | undefined, value: string): string[] | undefined => {
  const next = list?.includes(value) ? list.filter((v) => v !== value) : [...(list ?? []), value]
  return next.length ? next : undefined
}

/** Offered options plus any selected ones the catalogue no longer has, so they can be unticked */
const withSelected = (
  offered: FilterOptionCount[] = [],
  selected: string[] = []
): FilterOptionCount[] => [
  ...offered,
  ...selected
    .filter((value) => !offered.some((option) => option.value === value))
    .map((value) => ({ value, count: 0 })),
]

/** An option's label with the number of products choosing it would show */
const Counted = ({ label, count }: { label: React.ReactNode; count?: number }) => (
  <>
    {label}
    {count !== undefined && <span className="text-muted-foreground"> ({count})</span>}
  </>
)

const toPrice = (text: string): number | undefined => (text.trim() ? Number(text) : undefined)

interface CheckListProps {
  legend: string
  name: string
  options: FilterOptionCount[]
  selected: string[] | undefined
  onToggle: (value: string) => void
}

/** A titled group of filter options */
const Group = ({ legend, children }: { legend: string; children: React.ReactNode }) => (
  <fieldset className="m-0 min-w-0 border-0 p-0">
    {/* Bootstrap's reboot makes legends large and full width */}
    <legend className="mb-3 w-auto p-0 text-sm font-semibold">{legend}</legend>
    {children}
  </fieldset>
)

/** A group of options; one that would show nothing is disabled unless already ticked */
const CheckList = ({ legend, name, options, selected, onToggle }: CheckListProps) => (
  <Group legend={legend}>
    <div className="grid gap-2.5">
      {options.map(({ value, count }) => {
        const checked = selected?.includes(value) ?? false
        const id = `${name}-${value}`
        return (
          <div key={value} className="flex items-center gap-2">
            <Checkbox
              id={id}
              checked={checked}
              disabled={count === 0 && !checked}
              onCheckedChange={() => {
                onToggle(value)
              }}
            />
            <Label htmlFor={id} className="block cursor-pointer font-normal">
              <Counted label={value} count={count} />
            </Label>
          </div>
        )
      })}
    </div>
  </Group>
)

/** The shop's product filters. Every change updates the URL, which reloads the list. */
const ProductFilters = () => {
  const dispatch = useAppDispatch()
  const { options, error } = useAppSelector((state) => state.productFilterOptions)
  const { filters, setFilters, clearFilters, activeFilterCount } = useProductFilters()

  // The counts depend on the filters and keyword, not on the sort or page
  const countsKey = toSearchParams({ ...filters, sort: undefined, page: undefined }).toString()
  useEffect(() => {
    void dispatch(loadFilterOptions({ ...filters, sort: undefined, page: undefined }))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- countsKey stands for filters
  }, [dispatch, countsKey])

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
    <aside aria-label="Product filters" className="grid gap-6">
      <div className="flex items-center justify-between">
        <h2 className="m-0 p-0 text-base font-semibold">Filters</h2>
        {activeFilterCount > 0 && (
          <Button variant="link" size="sm" className="h-auto p-0" onClick={clearFilters}>
            Clear all
          </Button>
        )}
      </div>

      {error && <Message variant="danger">{error}</Message>}

      <CheckList
        legend="Category"
        name="category"
        options={withSelected(options?.categories, filters.category)}
        selected={filters.category}
        onToggle={(value) => {
          setFilters({ category: toggle(filters.category, value) })
        }}
      />
      <CheckList
        legend="Brand"
        name="brand"
        options={withSelected(options?.brands, filters.brand)}
        selected={filters.brand}
        onToggle={(value) => {
          setFilters({ brand: toggle(filters.brand, value) })
        }}
      />

      <form onSubmit={applyPrice} className="m-0">
        <Group legend="Price">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="price-min" className="sr-only">
                Minimum price
              </Label>
              <Input
                id="price-min"
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                placeholder={options ? `$${formatPrice(options.price.min)}` : 'Min'}
                value={minPrice}
                aria-invalid={priceError ? true : undefined}
                onChange={(e) => setMinPrice(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="price-max" className="sr-only">
                Maximum price
              </Label>
              <Input
                id="price-max"
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                placeholder={options ? `$${formatPrice(options.price.max)}` : 'Max'}
                value={maxPrice}
                aria-invalid={priceError ? true : undefined}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>
          {priceError && (
            <p role="alert" className="m-0 mt-2 text-xs text-destructive">
              {priceError}
            </p>
          )}
          <Button type="submit" variant="outline" size="sm" className="mt-3 w-full">
            Apply price
          </Button>
        </Group>
      </form>

      <Group legend="Customer rating">
        <RadioGroup
          name="rating"
          className="gap-2.5"
          value={filters.rating === undefined ? 'any' : String(filters.rating)}
          onValueChange={(value) => {
            setFilters({ rating: value === 'any' ? undefined : Number(value) })
          }}
        >
          <div className="flex items-center gap-2">
            <RadioGroupItem value="any" id="rating-any" />
            <Label htmlFor="rating-any" className="block cursor-pointer font-normal">
              <Counted label="Any rating" count={options?.anyRating} />
            </Label>
          </div>
          {(options?.ratings ?? []).map(({ value, count }) => {
            const id = `rating-${String(value)}`
            return (
              <div key={value} className="flex items-center gap-2">
                <RadioGroupItem
                  value={String(value)}
                  id={id}
                  disabled={count === 0 && filters.rating !== value}
                />
                <Label htmlFor={id} className="cursor-pointer gap-1 font-normal">
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <Rating value={value} /> <span>&amp; up</span>
                  </span>
                  <span className="sr-only">{value} stars and up</span>
                  <span className="text-muted-foreground"> ({count})</span>
                </Label>
              </div>
            )
          })}
        </RadioGroup>
      </Group>

      <Group legend="Availability">
        <div className="flex items-center gap-2">
          <Switch
            id="in-stock"
            checked={filters.inStock ?? false}
            onCheckedChange={(checked) => {
              setFilters({ inStock: checked || undefined })
            }}
          />
          <Label htmlFor="in-stock" className="block cursor-pointer font-normal">
            <Counted label="In stock only" count={options?.inStock} />
          </Label>
        </div>
      </Group>
    </aside>
  )
}

export default ProductFilters
