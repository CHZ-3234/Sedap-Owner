import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'

function errorMessage(error, fallback) {
  if (!error.response) {
    return "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."
  }
  return fallback
}

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/products')
      return Array.isArray(data) ? data : []
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Mahsulotlarni olib bo'lmadi"))
    }
  },
  { condition: (_, { getState }) => getState().products.status !== 'loading' },
)

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/categories')
      return Array.isArray(data) ? data : []
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Kategoriyalarni olib bo'lmadi"))
    }
  },
)

// PATCH only the given fields: { discount, discountUntil } or { available }.
export const updateProduct = createAsyncThunk(
  'products/updateProduct',
  async ({ id, changes }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/products/${id}`, changes)
      return data
    } catch (error) {
      return rejectWithValue(errorMessage(error, "Mahsulotni saqlab bo'lmadi"))
    }
  },
)

const initialState = {
  items: [],
  categories: [],
  status: 'idle',
  error: null,
  savingId: null,
}

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categories = action.payload
      })
      .addCase(updateProduct.pending, (state, action) => {
        state.savingId = action.meta.arg.id
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.savingId = null
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item,
        )
      })
      .addCase(updateProduct.rejected, (state) => {
        state.savingId = null
      })
  },
})

export default productsSlice.reducer

export const selectProducts = (state) => state.products.items
export const selectCategories = (state) => state.products.categories
export const selectProductsState = (state) => state.products
