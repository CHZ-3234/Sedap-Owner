import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'
import { clearToken, setToken } from '@/api/token'

const initialState = {
  user: null,
  token: null,
  status: 'idle',
  error: null,
}

function mapLoginError(error) {
  if (!error.response) {
    return "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."
  }

  const message = String(error.response.data?.error || '')
  if (message.toLowerCase().includes('invalid credentials')) {
    return "Email yoki parol noto'g'ri"
  }
  if (message.toLowerCase().includes('not active')) {
    return 'Hisobingiz faol emas. Administratorga murojaat qiling.'
  }
  return 'Kirishda xatolik yuz berdi. Qayta urinib ko\'ring.'
}

export const loginOwner = createAsyncThunk(
  'auth/loginOwner',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      // Plain json-server: find the worker by email + password.
      const { data } = await api.get('/workers', {
        params: { email: email.trim().toLowerCase(), password },
      })

      const found = data?.[0]

      if (!found) {
        return rejectWithValue("Email yoki parol noto'g'ri")
      }

      // Never keep the password in the client state.
      const { password: _password, ...worker } = found

      if (worker.role !== 'owner') {
        return rejectWithValue(
          "Bu panel faqat owner uchun. Xodimlar o'z panelidan foydalanishi kerak.",
        )
      }

      if (worker.status !== 'active') {
        return rejectWithValue(
          'Hisobingiz faol emas. Administratorga murojaat qiling.',
        )
      }

      // json-server has no tokens; keep a simple session marker.
      const token = `owner-${worker.id}`
      setToken(token)

      return {
        user: worker,
        token,
      }
    } catch (error) {
      return rejectWithValue(mapLoginError(error))
    }
  },
)

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: () => {
      clearToken()
      return initialState
    },
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginOwner.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(loginOwner.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload.user
        state.token = action.payload.token
        state.error = null
      })
      .addCase(loginOwner.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || 'Kirishda xatolik yuz berdi'
      })
  },
})

export const { logout, clearError } = authSlice.actions
export default authSlice.reducer

export const selectAuth = (state) => state.auth
export const selectUser = (state) => state.auth.user
export const selectIsAuthenticated = (state) => Boolean(state.auth.user)
