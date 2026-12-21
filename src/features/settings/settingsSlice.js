import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'
import { DEFAULT_SETTINGS } from '@/utils/delays'

const offline = "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."

export const fetchSettings = createAsyncThunk(
  'settings/fetchSettings',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/settings')
      return data && typeof data === 'object' && !Array.isArray(data) ? data : {}
    } catch (error) {
      return rejectWithValue(error.response ? "Sozlamalarni olib bo'lmadi" : offline)
    }
  },
)

// PATCH /settings changes the single settings object.
export const updateSettings = createAsyncThunk(
  'settings/updateSettings',
  async (changes, { rejectWithValue }) => {
    try {
      const { data } = await api.patch('/settings', changes)
      return data
    } catch (error) {
      return rejectWithValue(error.response ? "Sozlamalarni saqlab bo'lmadi" : offline)
    }
  },
)

const settingsSlice = createSlice({
  name: 'settings',
  initialState: { value: DEFAULT_SETTINGS, status: 'idle', saving: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.value = { ...DEFAULT_SETTINGS, ...action.payload }
      })
      .addCase(fetchSettings.rejected, (state) => {
        state.status = 'failed'
      })
      .addCase(updateSettings.pending, (state) => {
        state.saving = true
      })
      .addCase(updateSettings.fulfilled, (state, action) => {
        state.saving = false
        state.value = { ...DEFAULT_SETTINGS, ...action.payload }
      })
      .addCase(updateSettings.rejected, (state) => {
        state.saving = false
      })
  },
})

export default settingsSlice.reducer

export const selectSettings = (state) => state.settings.value
export const selectSettingsSaving = (state) => state.settings.saving
