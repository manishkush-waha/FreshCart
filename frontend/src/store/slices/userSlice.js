import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import client from '../../api/client'

export const fetchProfile = createAsyncThunk('user/fetchProfile', async (_, { rejectWithValue }) => {
  try {
    const response = await client.get('/users/profile')
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load profile')
  }
})

export const updateProfile = createAsyncThunk('user/updateProfile', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.put('/users/profile', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to update profile')
  }
})

export const fetchAnalytics = createAsyncThunk('user/fetchAnalytics', async (_, { rejectWithValue }) => {
  try {
    const response = await client.get('/admin/analytics')
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load analytics')
  }
})

export const fetchAdminOrders = createAsyncThunk('user/fetchAdminOrders', async (_, { rejectWithValue }) => {
  try {
    const response = await client.get('/admin/orders')
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load orders')
  }
})

export const updateAdminOrderStatus = createAsyncThunk(
  'user/updateAdminOrderStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const response = await client.put(`/admin/orders/${id}/status`, null, { params: { status } })
      return response.data.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Failed to update order status')
    }
  }
)

export const fetchWishlist = createAsyncThunk('user/fetchWishlist', async (_, { rejectWithValue }) => {
  try {
    const response = await client.get('/wishlist')
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to load wishlist')
  }
})

export const addWishlist = createAsyncThunk('user/addWishlist', async (productId, { rejectWithValue }) => {
  try {
    const response = await client.post('/wishlist', null, { params: { productId } })
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to add wishlist item')
  }
})

export const removeWishlist = createAsyncThunk('user/removeWishlist', async (id, { rejectWithValue }) => {
  try {
    const response = await client.delete(`/wishlist/${id}`)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to remove wishlist item')
  }
})

const userSlice = createSlice({
  name: 'user',
  initialState: {
    profile: null,
    analytics: null,
    adminOrders: [],
    wishlist: [],
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.profile = action.payload
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.profile = action.payload
      })
      .addCase(fetchAnalytics.fulfilled, (state, action) => {
        state.analytics = action.payload
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.adminOrders = action.payload
      })
      .addCase(updateAdminOrderStatus.fulfilled, (state, action) => {
        state.adminOrders = state.adminOrders.map((order) => (order.id === action.payload.id ? action.payload : order))
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload
      })
      .addCase(addWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload
      })
      .addCase(removeWishlist.fulfilled, (state, action) => {
        state.wishlist = action.payload
      })
  }
})

export default userSlice.reducer
