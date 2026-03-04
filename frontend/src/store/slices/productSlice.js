import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import client from '../../api/client'

export const fetchProducts = createAsyncThunk('product/fetchProducts', async (params = {}, { rejectWithValue }) => {
  try {
    const response = await client.get('/products', { params })
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load products')
  }
})

export const fetchProductById = createAsyncThunk('product/fetchProductById', async (id, { rejectWithValue }) => {
  try {
    const response = await client.get(`/products/${id}`)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load product')
  }
})

export const fetchRelatedProducts = createAsyncThunk('product/fetchRelated', async (id, { rejectWithValue }) => {
  try {
    const response = await client.get(`/products/${id}/related`)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load related products')
  }
})

export const fetchCategories = createAsyncThunk('product/fetchCategories', async (_, { rejectWithValue }) => {
  try {
    const response = await client.get('/categories')
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load categories')
  }
})

export const fetchReviews = createAsyncThunk('product/fetchReviews', async (productId, { rejectWithValue }) => {
  try {
    const response = await client.get(`/reviews/product/${productId}`)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load reviews')
  }
})

export const createReview = createAsyncThunk('product/createReview', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.post('/reviews', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create review')
  }
})

export const deleteReview = createAsyncThunk('product/deleteReview', async (reviewId, { rejectWithValue }) => {
  try {
    await client.delete(`/reviews/${reviewId}`)
    return reviewId
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete review')
  }
})

export const createCategory = createAsyncThunk('product/createCategory', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.post('/categories', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create category')
  }
})

export const deleteCategory = createAsyncThunk('product/deleteCategory', async (id, { rejectWithValue }) => {
  try {
    await client.delete(`/categories/${id}`)
    return id
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete category')
  }
})

export const createProduct = createAsyncThunk('product/createProduct', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.post('/products', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create product')
  }
})

export const updateProduct = createAsyncThunk('product/updateProduct', async ({ id, payload }, { rejectWithValue }) => {
  try {
    const response = await client.put(`/products/${id}`, payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update product')
  }
})

export const deleteProduct = createAsyncThunk('product/deleteProduct', async (id, { rejectWithValue }) => {
  try {
    await client.delete(`/products/${id}`)
    return id
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to delete product')
  }
})

const productSlice = createSlice({
  name: 'product',
  initialState: {
    products: [],
    categories: [],
    selectedProduct: null,
    relatedProducts: [],
    reviews: [],
    pagination: {
      page: 0,
      size: 20,
      totalElements: 0,
      totalPages: 0,
      last: true
    },
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.products = action.payload.content
        state.pagination = {
          page: action.payload.page,
          size: action.payload.size,
          totalElements: action.payload.totalElements,
          totalPages: action.payload.totalPages,
          last: action.payload.last
        }
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.selectedProduct = action.payload
      })
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.relatedProducts = action.payload
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.reviews = action.payload
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.reviews.unshift(action.payload)
      })
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.reviews = state.reviews.filter((review) => review.id !== action.payload)
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload
      })
      .addCase(createCategory.fulfilled, (state, action) => {
        state.categories.push(action.payload)
      })
      .addCase(deleteCategory.fulfilled, (state, action) => {
        state.categories = state.categories.filter((category) => category.id !== action.payload)
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.products.unshift(action.payload)
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.products = state.products.map((product) => (product.id === action.payload.id ? action.payload : product))
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter((product) => product.id !== action.payload)
      })
  }
})

export default productSlice.reducer
