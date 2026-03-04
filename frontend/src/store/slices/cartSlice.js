import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import client from '../../api/client'

export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, { rejectWithValue }) => {
  try {
    const response = await client.get('/cart')
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load cart')
  }
})

export const addToCart = createAsyncThunk('cart/addToCart', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.post('/cart/add', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to add item')
  }
})

export const updateCartItem = createAsyncThunk('cart/updateCartItem', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.put('/cart/update', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update cart item')
  }
})

export const removeCartItem = createAsyncThunk('cart/removeCartItem', async (id, { rejectWithValue }) => {
  try {
    const response = await client.delete(`/cart/remove/${id}`)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to remove cart item')
  }
})

export const clearCart = createAsyncThunk('cart/clearCart', async (_, { rejectWithValue }) => {
  try {
    await client.delete('/cart/clear')
    return { id: null, items: [], totalAmount: 0, totalItems: 0 }
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to clear cart')
  }
})

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cart: { id: null, items: [], totalAmount: 0, totalItems: 0 },
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCart.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.cart = action.payload
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.cart = action.payload
      })
      .addCase(updateCartItem.fulfilled, (state, action) => {
        state.cart = action.payload
      })
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.cart = action.payload
      })
      .addCase(clearCart.fulfilled, (state, action) => {
        state.cart = action.payload
      })
  }
})

export default cartSlice.reducer
