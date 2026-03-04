import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import client from '../../api/client'

const accessToken = localStorage.getItem('accessToken')
const refreshToken = localStorage.getItem('refreshToken')
const userMeta = localStorage.getItem('userMeta')

export const login = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.post('/auth/login', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Login failed')
  }
})

export const register = createAsyncThunk('auth/register', async (payload, { rejectWithValue }) => {
  try {
    const response = await client.post('/auth/register', payload)
    return response.data.data
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Registration failed')
  }
})

export const logout = createAsyncThunk('auth/logout', async (_, { getState }) => {
  const token = getState().auth.refreshToken
  if (token) {
    await client.post('/auth/logout', { refreshToken: token })
  }
  return true
})

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    accessToken,
    refreshToken,
    user: userMeta ? JSON.parse(userMeta) : null,
    status: 'idle',
    error: null
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        state.user = {
          userId: action.payload.userId,
          name: action.payload.name,
          email: action.payload.email,
          role: action.payload.role
        }
        state.error = null

        localStorage.setItem('accessToken', action.payload.accessToken)
        localStorage.setItem('refreshToken', action.payload.refreshToken)
        localStorage.setItem('userMeta', JSON.stringify(state.user))
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(register.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(register.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.accessToken = action.payload.accessToken
        state.refreshToken = action.payload.refreshToken
        state.user = {
          userId: action.payload.userId,
          name: action.payload.name,
          email: action.payload.email,
          role: action.payload.role
        }
        state.error = null

        localStorage.setItem('accessToken', action.payload.accessToken)
        localStorage.setItem('refreshToken', action.payload.refreshToken)
        localStorage.setItem('userMeta', JSON.stringify(state.user))
      })
      .addCase(register.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(logout.fulfilled, (state) => {
        state.accessToken = null
        state.refreshToken = null
        state.user = null
        state.status = 'idle'
        state.error = null

        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('userMeta')
      })
  }
})

export default authSlice.reducer
