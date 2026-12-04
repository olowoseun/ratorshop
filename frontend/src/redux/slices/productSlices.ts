// One slice per piece of product state, each keeping the shape of the reducer it replaced.
import { createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

import type {
  ProductDTO,
  ProductFilterOptions,
  ProductListQuery,
  ProductListResponse,
  RequestStatus,
  ReviewBody,
  UpdateProductBody,
} from '../../types'
import { toSearchParams } from '../../utils/productFilters'
import { apiThunk, authConfig, failed } from '../apiHelpers'

// ---------- Thunks ----------

export const loadProducts = apiThunk<ProductListResponse, ProductListQuery>(
  'productList/load',
  async (query) =>
    (await axios.get<ProductListResponse>(`/api/products?${toSearchParams(query).toString()}`)).data
)

/** The filter options, counted for the products matching `query`'s other filters */
export const loadFilterOptions = apiThunk<ProductFilterOptions, ProductListQuery>(
  'productFilterOptions/load',
  async (query) =>
    (
      await axios.get<ProductFilterOptions>(
        `/api/products/filters?${toSearchParams(query).toString()}`
      )
    ).data
)

export const loadTopRatedProducts = apiThunk<ProductDTO[]>(
  'topRatedProduct/load',
  async () => (await axios.get<ProductDTO[]>('/api/products/top')).data
)

export const getProductDetails = apiThunk<ProductDTO, string>(
  'productDetails/load',
  async (id) => (await axios.get<ProductDTO>(`/api/products/${id}`)).data
)

export const deleteProduct = apiThunk<undefined, string>(
  'productDelete/delete',
  async (id, { getState }) => {
    await axios.delete(`/api/products/${id}`, authConfig(getState))
  }
)

export const createProduct = apiThunk<ProductDTO>(
  'productCreate/create',
  async (_, { getState }) =>
    (await axios.post<ProductDTO>('/api/products', {}, authConfig(getState, { json: true }))).data
)

export const updateProduct = apiThunk<ProductDTO, UpdateProductBody & { _id: string }>(
  'productUpdate/update',
  async (product, { getState }) =>
    (
      await axios.put<ProductDTO>(
        `/api/products/${product._id}`,
        product,
        authConfig(getState, { json: true })
      )
    ).data
)

export const createProductReview = apiThunk<undefined, { productId: string; review: ReviewBody }>(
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

export interface ProductListState extends RequestStatus {
  products?: ProductDTO[]
  pages?: number
  page?: number
  count?: number
  /** The newest request: an older one finishing later must not replace its results */
  requestId?: string
}

const productListSlice = createSlice({
  name: 'productList',
  initialState: { products: [] } as ProductListState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadProducts.pending, (_state, { meta }) => ({
        loading: true,
        products: [],
        requestId: meta.requestId,
      }))
      .addCase(loadProducts.fulfilled, (state, { payload, meta }) =>
        meta.requestId !== state.requestId
          ? state
          : {
              loading: false,
              products: payload.products,
              pages: payload.pages,
              page: payload.page,
              count: payload.count,
              requestId: meta.requestId,
            }
      )
      .addCase(loadProducts.rejected, (state, action) =>
        action.meta.requestId !== state.requestId ? state : failed(state, action)
      )
  },
})

export interface ProductDetailsState extends RequestStatus {
  product?: ProductDTO
}

const productDetailsSlice = createSlice({
  name: 'productDetails',
  initialState: {} as ProductDetailsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Spread after `loading` as before: a refetch keeps showing the current product
      .addCase(getProductDetails.pending, (state) => ({ loading: true, ...state }))
      .addCase(getProductDetails.fulfilled, (_state, { payload }) => ({
        loading: false,
        product: payload,
      }))
      .addCase(getProductDetails.rejected, failed)
  },
})

const productDeleteSlice = createSlice({
  name: 'productDelete',
  initialState: {} as RequestStatus,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(deleteProduct.pending, () => ({ loading: true }))
      .addCase(deleteProduct.fulfilled, () => ({ loading: false, success: true }))
      .addCase(deleteProduct.rejected, failed)
  },
})

export interface ProductCreateState extends RequestStatus {
  product?: ProductDTO
}

const productCreateSlice = createSlice({
  name: 'productCreate',
  initialState: {} as ProductCreateState,
  reducers: {
    productCreateReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(createProduct.pending, () => ({ loading: true }))
      .addCase(createProduct.fulfilled, (_state, { payload }) => ({
        loading: false,
        success: true,
        product: payload,
      }))
      .addCase(createProduct.rejected, failed)
  },
})

export interface ProductUpdateState extends RequestStatus {
  product?: ProductDTO
}

const productUpdateSlice = createSlice({
  name: 'productUpdate',
  initialState: {} as ProductUpdateState,
  reducers: {
    productUpdateReset: () => ({}),
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateProduct.pending, () => ({ loading: true }))
      .addCase(updateProduct.fulfilled, (_state, { payload }) => ({
        loading: false,
        success: true,
        product: payload,
      }))
      .addCase(updateProduct.rejected, failed)
  },
})

const productCreateReviewSlice = createSlice({
  name: 'productCreateReview',
  initialState: {} as RequestStatus,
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

export interface TopRatedProductState extends RequestStatus {
  products?: ProductDTO[]
}

const topRatedProductSlice = createSlice({
  name: 'topRatedProduct',
  initialState: { products: [] } as TopRatedProductState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTopRatedProducts.pending, () => ({ loading: true, products: [] }))
      .addCase(loadTopRatedProducts.fulfilled, (_state, { payload }) => ({
        loading: false,
        products: payload,
      }))
      .addCase(loadTopRatedProducts.rejected, failed)
  },
})

export interface ProductFilterOptionsState extends RequestStatus {
  options?: ProductFilterOptions
  /** The newest request: an older one finishing later must not replace its counts */
  requestId?: string
}

// Reloaded whenever the filters change, since the counts depend on them. The previous options stay
// shown while loading, so the sidebar doesn't flicker.
const productFilterOptionsSlice = createSlice({
  name: 'productFilterOptions',
  initialState: {} as ProductFilterOptionsState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadFilterOptions.pending, (state, { meta }) => ({
        ...state,
        loading: true,
        requestId: meta.requestId,
      }))
      .addCase(loadFilterOptions.fulfilled, (state, { payload, meta }) =>
        meta.requestId !== state.requestId
          ? state
          : { loading: false, options: payload, requestId: meta.requestId }
      )
      .addCase(loadFilterOptions.rejected, (state, action) =>
        action.meta.requestId !== state.requestId ? state : { ...state, ...failed(state, action) }
      )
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
  productFilterOptions: productFilterOptionsSlice.reducer,
}
