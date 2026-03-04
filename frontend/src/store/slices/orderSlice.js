import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import client from '../../api/client'

export const createOrder = createAsyncThunk('order/createOrder', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.post('/orders/create', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to create order')
  }
})

export const fetchUserOrders = createAsyncThunk('order/fetchUserOrders', async (_, { rejectWithValue }) => {
  try {
    const response = await client.get('/orders/user')
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load orders')
  }
})

export const fetchOrderById = createAsyncThunk('order/fetchOrderById', async (id, { rejectWithValue }) => {
  try {
    const response = await client.get(`/orders/${id}`)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load order details')
  }
})

export const cancelOrder = createAsyncThunk('order/cancelOrder', async (id, { rejectWithValue }) => {
  try {
    const response = await client.put(`/orders/cancel/${id}`)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to cancel order')
  }
})

export const createPayment = createAsyncThunk('order/createPayment', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.post('/payment/create', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to initiate payment')
  }
})

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    orders: [],
    currentOrder: null,
    currentPayment: null,
    status: 'idle',
    error: null
  },
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null
      state.currentPayment = null
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createOrder.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(createOrder.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.currentOrder = action.payload
      })
      .addCase(createOrder.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.orders = action.payload
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.currentOrder = action.payload
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.orders = state.orders.map((order) => (order.id === action.payload.id ? action.payload : order))
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.currentPayment = action.payload
      })
  }
})

export const { clearCurrentOrder } = orderSlice.actions
export default orderSlice.reducer
