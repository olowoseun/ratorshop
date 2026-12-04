import React, { useEffect, useState } from 'react'
import { Button, Col, Collapse, Form, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'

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

const HomeScreen = () => {
  const { filters, setFilters, clearFilters, activeFilterCount } = useProductFilters()
  const { keyword } = filters
  const narrowed = Boolean(keyword) || activeFilterCount > 0

  // On phones the filters sit behind a button; from the md breakpoint they are always shown
  const [showFilters, setShowFilters] = useState(false)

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
        <Link to="/" className="btn btn-dark">
          Go back
        </Link>
      ) : (
        <ProductCarousel />
      )}

      <Row className="align-items-center">
        <Col xs={12} md>
          <h1>{keyword ? `Results for “${keyword}”` : 'Products'}</h1>
        </Col>
        <Col xs="auto" className="d-md-none mb-2">
          <Button
            variant="outline-dark"
            size="sm"
            aria-controls="product-filters"
            aria-expanded={showFilters}
            onClick={() => setShowFilters((shown) => !shown)}
          >
            Filters{activeFilterCount > 0 && ` (${String(activeFilterCount)})`}
          </Button>
        </Col>
        <Col xs="auto" className="mb-2">
          <Form.Group controlId="sort" className="d-flex align-items-center mb-0">
            <Form.Label className="mb-0 mr-2 text-nowrap">Sort by</Form.Label>
            <Form.Control
              as="select"
              size="sm"
              custom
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
            </Form.Control>
          </Form.Group>
        </Col>
      </Row>

      <Row>
        <Col md={3}>
          <Collapse in={showFilters}>
            <div id="product-filters" className="filters-collapse">
              <ProductFilters />
            </div>
          </Collapse>
        </Col>
        <Col md={9}>
          {loading ? (
            <Loader />
          ) : error ? (
            <Message variant="danger">{error}</Message>
          ) : products.length === 0 ? (
            <Message variant="info">
              {activeFilterCount > 0 ? (
                <>
                  No products match these filters.{' '}
                  <Button variant="link" className="p-0 align-baseline" onClick={clearFilters}>
                    Clear filters
                  </Button>
                </>
              ) : (
                'No products found.'
              )}
            </Message>
          ) : (
            <>
              <p className="text-muted" aria-live="polite">
                {count === 1 ? '1 product' : `${String(count ?? products.length)} products`}
              </p>
              <Row>
                {products.map((product) => (
                  <Col sm={12} md={6} lg={4} key={product._id}>
                    <Product product={product} />
                  </Col>
                ))}
              </Row>
              <Paginate pages={pages} page={page} />
            </>
          )}
        </Col>
      </Row>
    </>
  )
}

export default HomeScreen
