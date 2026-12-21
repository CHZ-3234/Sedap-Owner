import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'

const offline = "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."

export const fetchPayrolls = createAsyncThunk(
  'payroll/fetchPayrolls',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/payrolls')
      return Array.isArray(data) ? data : []
    } catch (error) {
      return rejectWithValue(error.response ? "Oylik yozuvlarini olib bo'lmadi" : offline)
    }
  },
)

// One record per worker and month: bonus, advance and the "paid" flag.
// Creates it on the first change, patches it afterwards.
export const saveAdjustment = createAsyncThunk(
  'payroll/saveAdjustment',
  async ({ workerId, month, changes }, { getState, rejectWithValue }) => {
    try {
      const existing = getState().payroll.items.find(
        (item) => item.workerId === workerId && item.month === month,
      )
      if (existing) {
        const { data } = await api.patch(`/payrolls/${existing.id}`, changes)
        return data
      }
      const { data } = await api.post('/payrolls', {
        workerId,
        month,
        bonus: 0,
        advance: 0,
        paid: false,
        paidAt: null,
        ...changes,
      })
      return data
    } catch (error) {
      return rejectWithValue(error.response ? "Saqlab bo'lmadi" : offline)
    }
  },
)

const payrollSlice = createSlice({
  name: 'payroll',
  initialState: { items: [], status: 'idle', savingKey: null, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchPayrolls.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchPayrolls.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchPayrolls.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(saveAdjustment.pending, (state, action) => {
        state.savingKey = `${action.meta.arg.workerId}:${action.meta.arg.month}`
      })
      .addCase(saveAdjustment.fulfilled, (state, action) => {
        state.savingKey = null
        const index = state.items.findIndex((item) => item.id === action.payload.id)
        if (index >= 0) state.items[index] = action.payload
        else state.items.push(action.payload)
      })
      .addCase(saveAdjustment.rejected, (state) => {
        state.savingKey = null
      })
  },
})

export default payrollSlice.reducer

export const selectPayrolls = (state) => state.payroll.items
export const selectPayrollState = (state) => state.payroll
