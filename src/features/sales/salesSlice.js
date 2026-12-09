import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'
import { createDemoSales } from '@/data/demoSales'

export const fetchSales = createAsyncThunk(
  'sales/fetchSales',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/orders')
      const apiOrders = Array.isArray(data) ? data : []

      return {
        orders: [...apiOrders, ...createDemoSales()],
        fetchedAt: new Date().toISOString(),
      }
    } catch (error) {
      if (error.response?.status === 401) {
        return rejectWithValue(
          "Sessiya muddati tugagan. Tizimdan chiqib, qayta kiring.",
        )
      }
      if (error.response) {
        return rejectWithValue(
          "Server xatosi. Sotuv ma'lumotlarini olib bo'lmadi.",
        )
      }
      return rejectWithValue(
        "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring.",
      )
    }
  },
)

const initialState = {
  orders: createDemoSales(),
  status: 'idle',
  error: null,
  fetchedAt: null,
}

const salesSlice = createSlice({
  name: 'sales',
  initialState,
  reducers: {
    clearSalesError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSales.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchSales.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.orders = action.payload.orders
        state.fetchedAt = action.payload.fetchedAt
        state.error = null
      })
      .addCase(fetchSales.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || "Ma'lumotlarni yuklab bo'lmadi"
      })
  },
})

export const { clearSalesError } = salesSlice.actions
export default salesSlice.reducer

export const selectSales = (state) => state.sales
export const selectOrders = (state) => state.sales.orders
export const selectSalesStatus = (state) => state.sales.status
