import React, { useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Table, Row, Col } from 'react-bootstrap'
import { LinkContainer } from 'react-router-bootstrap'
import Message from '../components/Message'
import Loader from '../components/Loader'

import {
  createProduct,
  deleteProduct,
  loadProducts,
  productCreateReset,
} from '../redux/slices/productSlices'
import Paginate from '../components/Paginate'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { formatPrice } from '../utils/prices'

const ProductListScreen = () => {
  const navigate = useNavigate()
  const pageNumber = useParams().pageNumber || 1

  const dispatch = useAppDispatch()

  const productList = useAppSelector((state) => state.productList)
  const { loading, error, products = [], pages, page } = productList

  const productDelete = useAppSelector((state) => state.productDelete)
  const { loading: loadingDelete, error: errorDelete, success: successDelete } = productDelete

  const productCreate = useAppSelector((state) => state.productCreate)
  const {
    loading: loadingCreate,
    error: errorCreate,
    success: successCreate,
    product: createdProduct,
  } = productCreate

  const userSignin = useAppSelector((state) => state.userSignin)
  const { userInfo } = userSignin

  useEffect(() => {
    dispatch(productCreateReset())
    // Signed-out visitors used to crash here reading userInfo.isAdmin
    if (!userInfo?.isAdmin) {
      navigate('/signin')
      return
    }
    if (successCreate && createdProduct) {
      navigate(`/admin/products/${createdProduct._id}/edit`)
    } else {
      // Newest first, so a product just created is at the top of page 1
      void dispatch(loadProducts({ page: Number(pageNumber), sort: 'newest' }))
    }
  }, [dispatch, navigate, userInfo, successDelete, successCreate, createdProduct, pageNumber])

  const createProductHandler = () => {
    void dispatch(createProduct())
  }

  const deleteHandler = (id: string) => {
    if (window.confirm('Are you sure?')) void dispatch(deleteProduct(id))
  }

  return (
    <>
      <Row className="align-items-center">
        <Col>
          <h1>Products</h1>
        </Col>
        <Col className="text-right">
          <Button className="my-3" onClick={createProductHandler}>
            <i className="fas fa-plus"></i> Create product
          </Button>
        </Col>
      </Row>
      {loadingDelete && <Loader />}
      {errorDelete && <Message variant="danger">{errorDelete}</Message>}
      {loadingCreate && <Loader />}
      {errorCreate && <Message variant="danger">{errorCreate}</Message>}
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : (
        <>
          <Table striped bordered hover responsive className="table-sm">
            <thead>
              <tr>
                <th>ID</th>
                <th>NAME</th>
                <th>PRICE</th>
                <th>CATEGORY</th>
                <th>BRAND</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product._id}>
                  <td>{product._id}</td>
                  <td>{product.name}</td>
                  <td>${formatPrice(product.price)}</td>
                  <td>{product.category}</td>
                  <td>{product.brand}</td>
                  <td>
                    <LinkContainer to={`/admin/products/${product._id}/edit`}>
                      <Button variant="dark" className="btn-sm">
                        <i className="fas fa-edit"></i>
                      </Button>
                    </LinkContainer>
                    <Button
                      variant="danger"
                      className="btn-sm"
                      onClick={() => deleteHandler(product._id)}
                    >
                      <i className="fas fa-trash"></i>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Paginate pages={pages} page={page} isAdmin={true} />
        </>
      )}
    </>
  )
}

export default ProductListScreen
