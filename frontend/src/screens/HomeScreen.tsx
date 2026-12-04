import React, { useEffect } from 'react'
import { Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import Product from '../components/Product'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { loadProducts } from '../redux/slices/productSlices'
import Loader from '../components/Loader'
import Message from '../components/Message'
import Paginate from '../components/Paginate'
import ProductCarousel from '../components/ProductCarousel'
import Meta from '../components/Meta'
import { toSearchParams } from '../utils/productFilters'
import { useProductFilters } from '../utils/useProductFilters'

const HomeScreen = () => {
  const { filters } = useProductFilters()
  const { keyword } = filters

  const dispatch = useAppDispatch()

  const productList = useAppSelector((state) => state.productList)
  const { loading, error, products = [], pages, page } = productList

  // Refetch when the query changes, not each time the URL object is rebuilt
  const queryKey = toSearchParams(filters).toString()
  useEffect(() => {
    void dispatch(loadProducts(filters))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- queryKey stands for filters
  }, [dispatch, queryKey])

  return (
    <>
      <Meta />
      {!keyword ? (
        <ProductCarousel />
      ) : (
        <Link to="/" className="btn btn-dark">
          Go back
        </Link>
      )}
      <h1>Latest Products</h1>
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : (
        <>
          <Row>
            {products.map((product) => (
              <Col sm={12} md={6} lg={4} xl={3} key={product._id}>
                <Product product={product} />
              </Col>
            ))}
          </Row>
          <Paginate pages={pages} page={page} />
        </>
      )}
    </>
  )
}

export default HomeScreen
