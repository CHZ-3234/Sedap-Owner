import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'

const offline = "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."

// Attendance of one month ("YYYY-MM"); `date` is "YYYY-MM-DD".
export const fetchAttendance = createAsyncThunk(
  'attendance/fetchAttendance',
  async (monthValue, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/attendance', { params: { date_like: `^${monthValue}` } })
      return { month: monthValue, items: Array.isArray(data) ? data : [] }
    } catch (error) {
      return rejectWithValue(error.response ? "Davomatni olib bo'lmadi" : offline)
    }
  },
)

// Owner fixes a day by hand: create the record or patch an existing one.
export const saveAttendanceRecord = createAsyncThunk(
  'attendance/saveAttendanceRecord',
  async ({ id, ...record }, { rejectWithValue }) => {
    try {
      if (id) {
        const { data } = await api.patch(`/attendance/${id}`, { ...record, method: 'manual' })
        return data
      }
      const { data } = await api.post('/attendance', { ...record, method: 'manual' })
      return data
    } catch (error) {
      return rejectWithValue(error.response ? "Davomatni saqlab bo'lmadi" : offline)
    }
  },
)

export const removeAttendanceRecord = createAsyncThunk(
  'attendance/removeAttendanceRecord',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/attendance/${id}`)
      return id
    } catch (error) {
      return rejectWithValue(error.response ? "Yozuvni olib tashlab bo'lmadi" : offline)
    }
  },
)

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: { items: [], month: null, status: 'idle', saving: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAttendance.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchAttendance.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.month = action.payload.month
        state.items = action.payload.items
      })
      .addCase(fetchAttendance.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload
      })
      .addCase(saveAttendanceRecord.pending, (state) => {
        state.saving = true
      })
      .addCase(saveAttendanceRecord.fulfilled, (state, action) => {
        state.saving = false
        const index = state.items.findIndex((item) => item.id === action.payload.id)
        if (index >= 0) state.items[index] = action.payload
        else state.items.push(action.payload)
      })
      .addCase(saveAttendanceRecord.rejected, (state) => {
        state.saving = false
      })
      .addCase(removeAttendanceRecord.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload)
      })
  },
})

export default attendanceSlice.reducer

export const selectAttendance = (state) => state.attendance.items
export const selectAttendanceState = (state) => state.attendance
