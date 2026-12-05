import React, { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import axios from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ImageIcon } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import PageHeader from '../components/admin/PageHeader'
import Field from '../components/Field'
import { useAppDispatch, useAppSelector } from '../redux/hooks'
import { getProductDetails, productUpdateReset, updateProduct } from '../redux/slices/productSlices'
import Message from '../components/Message'
import Loader from '../components/Loader'
import { useRequiredParam } from '../utils/useRequiredParam'
import { getErrorMessage } from '../redux/getErrorMessage'

const ProductEditScreen = () => {
  const navigate = useNavigate()
  const productId = useRequiredParam('id')

  const [name, setName] = useState('')
  const [price, setPrice] = useState(0)
  const [image, setImage] = useState('')
  const [brand, setBrand] = useState('')
  const [category, setCategory] = useState('')
  const [description, setDescription] = useState('')
  const [countInStock, setCountInStock] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const dispatch = useAppDispatch()

  const productDetails = useAppSelector((state) => state.productDetails)
  const { loading, error, product } = productDetails

  const { userInfo } = useAppSelector((state) => state.userSignin)

  const productUpdate = useAppSelector((state) => state.productUpdate)
  const { loading: loadingUpdate, error: errorUpdate, success: successUpdate } = productUpdate

  useEffect(() => {
    if (successUpdate) {
      dispatch(productUpdateReset())
      navigate('/admin/products')
    } else {
      if (!product || product._id !== productId) {
        void dispatch(getProductDetails(productId))
        return
      }

      // Fill the form only once this product is loaded
      setName(product.name)
      setPrice(product.price)
      setImage(product.image)
      setBrand(product.brand)
      setCategory(product.category)
      setDescription(product.description)
      setCountInStock(product.countInStock)
    }
  }, [dispatch, navigate, product, productId, successUpdate])

  const submitHandler = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    void dispatch(
      updateProduct({
        _id: productId,
        name,
        price,
        image,
        brand,
        category,
        description,
        countInStock,
      })
    )
  }

  const uploadFileHandler = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const formData = new FormData()
    formData.append('image', file)
    setUploading(true)

    try {
      // Uploading requires a signed-in admin
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo?.token ?? ''}`,
        },
      }

      const { data } = await axios.post<string>('/api/uploads', formData, config)
      setImage(data)
      setUploadError(null)
    } catch (err) {
      // e.g. a file that isn't a JPG or PNG
      setUploadError(getErrorMessage(err))
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <Button asChild variant="ghost" size="sm" className="-ml-2 mb-4">
        <Link to="/admin/products">
          <ArrowLeft />
          Back to products
        </Link>
      </Button>
      <PageHeader title="Edit product" />
      {loadingUpdate && <Loader />}
      {errorUpdate && <Message variant="danger">{errorUpdate}</Message>}
      {loading ? (
        <Loader />
      ) : error ? (
        <Message variant="danger">{error}</Message>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,42rem)_20rem]">
          <Card>
            <CardContent>
              <form onSubmit={submitHandler} className="m-0 grid gap-4">
                <Field
                  id="name"
                  label="Name"
                  placeholder="Enter name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="price"
                    label="Price"
                    type="number"
                    min={0}
                    step="0.01"
                    placeholder="Enter price"
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                  />
                  <Field
                    id="countInStock"
                    label="Count in stock"
                    type="number"
                    min={0}
                    placeholder="Enter count in stock"
                    value={countInStock}
                    onChange={(e) => setCountInStock(Number(e.target.value))}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    id="brand"
                    label="Brand"
                    placeholder="Enter brand"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                  />
                  <Field
                    id="category"
                    label="Category"
                    placeholder="Enter category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    rows={4}
                    placeholder="Enter description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
                <Field
                  id="image"
                  label="Image URL"
                  placeholder="Enter image url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                />
                <div className="grid gap-2">
                  <Label htmlFor="image-file">Or upload an image (JPG or PNG)</Label>
                  <Input
                    id="image-file"
                    type="file"
                    accept="image/jpeg,image/png"
                    className="cursor-pointer py-1.5 file:mr-3 file:cursor-pointer file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground"
                    onChange={(e) => void uploadFileHandler(e)}
                  />
                  {uploading && <Loader />}
                  {uploadError && <Message variant="danger">{uploadError}</Message>}
                </div>
                <Button type="submit" className="mt-2 justify-self-start">
                  Update
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="gap-4 lg:sticky lg:top-20">
            <CardHeader>
              <CardTitle>
                <h2 className="m-0 p-0 text-base font-semibold">Image preview</h2>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {image ? (
                <img
                  src={image}
                  alt={name ? `Preview of ${name}` : 'Product image preview'}
                  className="aspect-[4/3] w-full rounded-lg border bg-white object-cover"
                />
              ) : (
                <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm text-muted-foreground">
                  <ImageIcon className="size-6" aria-hidden="true" />
                  No image yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}

export default ProductEditScreen
