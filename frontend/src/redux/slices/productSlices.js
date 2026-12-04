// One slice per piece of product state, each keeping the shape of the reducer it replaced.
import { createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

import { apiThunk, authConfig, failed } from '../apiHelpers'

// ---------- Thunks ----------

export const loadProducts = apiThunk(
  'productList/load',
  async ({ keyword = '', pageNumber = '' } = {}) =>
    (await axios.get(`/api/products?keyword=${keyword}&pageNumber=${pageNumber}`)).data
)

export const loadTopRatedProducts = apiThunk(
  'topRatedProduct/load',
  async () => (await axios.get('/api/products/top')).data
)

export const getProductDetails = apiThunk(
  'productDetails/load',
  async (id) => (await axios.get(`/api/products/${id}`)).data
)

export const deleteProduct = apiThunk('productDelete/delete', async (id, { getState }) => {
  await axios.delete(`/api/products/${id}`, authConfig(getState))
})

export const createProduct = apiThunk(
  'productCreate/create',
  async (_, { getState }) =>
    (await axios.post('/api/products', {}, authConfig(getState, { json: true }))).data
)

export const updateProduct = apiThunk(
  'productUpdate/update',
  async (product, { getState }) =>
    (await axios.put(`/api/products/${product._id}`, product, authConfig(getState, { json: true })))
      .data
)

export const createProductReview = apiThunk(
  'productCreateReview/create',
  async ({ productId, review }, { getState }) => {
    await axios.post(
      `/api/products/${productId}/reviews`,
      review,
      authConfig(getState, { json: true })
    )
  }
)

// ---------- Slices ----------

const productListSlice = createSlice({
  name: 'productList',
  initialState: { products: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, () => ({ loading: true, products: [] }))
      .addCase(loadProducts.fulfilled, (state, { payload }) => ({
        loading: false,
        products: payload.products,
        pages: payload.pages,
        page: payload.page,
      }))
      .addCase(loadProducts.rejected, failed)
  },
})

const productDetailsSlice = createSlice({
  name: 'productDetails',
  initialState: { product: { reviews: [] } },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Spread after `loading` as before: a refetch keeps showing the current product
      .addCase(getProductDetails.pending, (state) => ({ loading: true, ...state }))
      .addCase(getProductDetails.fulfilled, (state, { payload }) => ({
        loading: false,
        product: payload,
      }))
      .addCase(getProductDetails.rejected, failed)
  },
})

const productDeleteSlice = createSlice({
  name: 'productDelete',
  initialState: {},
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(deleteProduct.pending, () => ({ loading: true }))
      .addCase(deleteProduct.fulfilled, () => ({ loading: false, success: true }))
      .addCase(deleteProduct.rejected, failed)
  },
})

const productCreateSlice = createSlice({
  name: 'productCreate',
  initialState: {},
  reducers: {
    productCreateReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(createProduct.pending, () => ({ loading: true }))
      .addCase(createProduct.fulfilled, (state, { payload }) => ({
        loading: false,
        success: true,
        product: payload,
      }))
      .addCase(createProduct.rejected, failed)
  },
})

const productUpdateSlice = createSlice({
  name: 'productUpdate',
  initialState: { product: {} },
  reducers: {
    productUpdateReset: () => ({ product: {} }),
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateProduct.pending, () => ({ loading: true }))
      .addCase(updateProduct.fulfilled, (state, { payload }) => ({
        loading: false,
        success: true,
        product: payload,
      }))
      .addCase(updateProduct.rejected, failed)
  },
})

const productCreateReviewSlice = createSlice({
  name: 'productCreateReview',
  initialState: {},
  reducers: {
    productCreateReviewReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(createProductReview.pending, () => ({ loading: true }))
      .addCase(createProductReview.fulfilled, () => ({ loading: false, success: true }))
      .addCase(createProductReview.rejected, failed)
  },
})

const topRatedProductSlice = createSlice({
  name: 'topRatedProduct',
  initialState: { products: [] },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTopRatedProducts.pending, () => ({ loading: true, products: [] }))
      .addCase(loadTopRatedProducts.fulfilled, (state, { payload }) => ({
        loading: false,
        products: payload,
      }))
      .addCase(loadTopRatedProducts.rejected, failed)
  },
})

export const { productCreateReset } = productCreateSlice.actions
export const { productUpdateReset } = productUpdateSlice.actions
export const { productCreateReviewReset } = productCreateReviewSlice.actions

export const productReducers = {
  productList: productListSlice.reducer,
  productDetails: productDetailsSlice.reducer,
  productDelete: productDeleteSlice.reducer,
  productCreate: productCreateSlice.reducer,
  productUpdate: productUpdateSlice.reducer,
  productCreateReview: productCreateReviewSlice.reducer,
  topRatedProduct: topRatedProductSlice.reducer,
}
