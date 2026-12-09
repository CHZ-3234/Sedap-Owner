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
      const { data } = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password,
      })

      const worker = data?.user

      if (!worker) {
        return rejectWithValue("Email yoki parol noto'g'ri")
      }

      if (worker.role !== 'owner') {
        api
          .post(
            '/auth/logout',
            {},
            { headers: { Authorization: `Bearer ${data.token}` } },
          )
          .catch(() => {})

        return rejectWithValue(
          "Bu panel faqat owner uchun. Xodimlar o'z panelidan foydalanishi kerak.",
        )
      }

      if (worker.status !== 'active') {
        return rejectWithValue(
          'Hisobingiz faol emas. Administratorga murojaat qiling.',
        )
      }

      setToken(data.token)

      return {
        user: worker,
        token: data.token,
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
