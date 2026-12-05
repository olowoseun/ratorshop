import React, { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Pencil, Plus, Trash2 } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import PageHeader from '../components/admin/PageHeader'
import Loader from '../components/Loader'
import Message from '../components/Message'
import Paginate from '../components/Paginate'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import {
  createProduct,
  deleteProduct,
  loadProducts,
  productCreateReset,
} from '../redux/slices/productSlices'
import { formatPrice } from '../utils/prices'

// AdminLayout lets only admins in
const ProductListScreen = () => {
  const navigate = useNavigate()
  const pageNumber = useParams().pageNumber || 1

  const dispatch = useAppDispatch()

  const { loading, error, products = [], pages, page } = useAppSelector(
    (state) => state.productList
  )
  const {
    loading: loadingDelete,
    error: errorDelete,
    success: successDelete,
  } = useAppSelector((state) => state.productDelete)
  const {
    loading: loadingCreate,
    error: errorCreate,
    success: successCreate,
    product: createdProduct,
  } = useAppSelector((state) => state.productCreate)

  useEffect(() => {
    dispatch(productCreateReset())
    if (successCreate && createdProduct) {
      navigate(`/admin/products/${createdProduct._id}/edit`)
    } else {
      // Newest first, so a product just created is at the top of page 1
      void dispatch(loadProducts({ page: Number(pageNumber), sort: 'newest' }))
    }
  }, [dispatch, navigate, successDelete, successCreate, createdProduct, pageNumber])

  const createProductHandler = () => {
    void dispatch(createProduct())
  }

  const deleteHandler = (id: string, name: string) => {
    if (window.confirm(`Delete ${name}? This can't be undone.`)) void dispatch(deleteProduct(id))
  }

  return (
    <>
      <PageHeader
        title="Products"
        description="The catalogue, newest first."
        action={
          <Button onClick={createProductHandler} disabled={loadingCreate}>
            <Plus />
            Create product
          </Button>
        }
      />
      {(loadingDelete || loadingCreate) && <Loader />}
      {errorDelete && <Message variant="danger">{errorDelete}</Message>}
      {errorCreate && <Message variant="danger">{errorCreate}</Message>}
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : (
        <>
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Product</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="hidden md:table-cell">Category</TableHead>
                  <TableHead className="hidden md:table-cell">Brand</TableHead>
                  <TableHead className="hidden xl:table-cell">ID</TableHead>
                  <TableHead className="pr-4">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product._id}>
                    <TableCell className="pl-4 whitespace-normal">
                      <div className="flex min-w-40 items-center gap-3">
                        <img
                          src={product.image}
                          alt=""
                          className="size-10 shrink-0 rounded-md border bg-white object-cover"
                        />
                        <span className="font-medium">{product.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      ${formatPrice(product.price)}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">{product.category}</TableCell>
                    <TableCell className="hidden md:table-cell">{product.brand}</TableCell>
                    <TableCell className="hidden font-mono text-xs text-muted-foreground xl:table-cell">
                      {product._id}
                    </TableCell>
                    <TableCell className="pr-4">
                      <div className="flex justify-end gap-1">
                        <Button asChild variant="ghost" size="icon">
                          <Link
                            to={`/admin/products/${product._id}/edit`}
                            aria-label={`Edit ${product.name}`}
                          >
                            <Pencil />
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete ${product.name}`}
                          onClick={() => deleteHandler(product._id, product.name)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
          <Paginate pages={pages} page={page} isAdmin={true} />
        </>
      )}
    </>
  )
}

export default ProductListScreen
