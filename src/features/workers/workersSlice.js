import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'

function resolveError(error, fallback) {
  if (!error.response) {
    return "Serverga ulanib bo'lmadi. Server ishlab turganini tekshiring."
  }

  const status = error.response.status
  const raw = String(error.response.data?.error || error.response.data?.message || '')

  if (status === 401) {
    return "Sessiya muddati tugagan. Tizimdan chiqib, qayta kiring."
  }

  const messages = {
    'Email already exists': 'Bu email bilan xodim allaqachon mavjud',
    'Phone already exists': 'Bu telefon raqami allaqachon mavjud',
    'Branch not found': 'Tanlangan filial topilmadi',
    'Only owner/manager can create workers': "Xodim qo'shish huquqi yo'q",
    'Only owner/manager can delete workers': "Xodimni o'chirish huquqi yo'q",
    'You cannot delete yourself': "O'zingizni o'chira olmaysiz",
    'Worker is not active': 'Xodim hisobi faol emas',
  }

  return messages[raw] || fallback
}

export const fetchDirectory = createAsyncThunk(
  'workers/fetchDirectory',
  async (_, { rejectWithValue }) => {
    try {
      const [workersResponse, branchesResponse] = await Promise.all([
        api.get('/workers'),
        api.get('/branches'),
      ])

      return {
        workers: Array.isArray(workersResponse.data) ? workersResponse.data : [],
        branches: Array.isArray(branchesResponse.data)
          ? branchesResponse.data
          : [],
      }
    } catch (error) {
      return rejectWithValue(
        resolveError(error, "Xodimlar ma'lumotlarini olib bo'lmadi."),
      )
    }
  },
)

export const createWorker = createAsyncThunk(
  'workers/createWorker',
  async (payload, { rejectWithValue }) => {
    try {
      const { data: existing } = await api.get('/workers', {
        params: { email: payload.email },
      })

      if (Array.isArray(existing) && existing.length > 0) {
        return rejectWithValue('Bu email bilan xodim allaqachon mavjud')
      }

      const now = new Date().toISOString()
      const worker = {
        fullName: payload.fullName,
        phone: payload.phone,
        email: payload.email,
        password: payload.password,
        role: payload.role,
        branchId: payload.branchId,
        status: 'active',
        avatar: null,
        createdAt: now,
        updatedAt: now,
      }

      const { data } = await api.post('/workers', worker)
      return data
    } catch (error) {
      return rejectWithValue(
        resolveError(error, "Xodimni qo'shib bo'lmadi. Qayta urinib ko'ring."),
      )
    }
  },
)

export const deleteWorker = createAsyncThunk(
  'workers/deleteWorker',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/workers/${id}`)
      return id
    } catch (error) {
      return rejectWithValue(
        resolveError(error, "Xodimni o'chirib bo'lmadi. Qayta urinib ko'ring."),
      )
    }
  },
)

const initialState = {
  items: [],
  branches: [],
  status: 'idle',
  error: null,
  saving: false,
  deletingId: null,
}

const workersSlice = createSlice({
  name: 'workers',
  initialState,
  reducers: {
    clearWorkersError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDirectory.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchDirectory.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload.workers
        state.branches = action.payload.branches
        state.error = null
      })
      .addCase(fetchDirectory.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || "Ma'lumotlarni yuklab bo'lmadi"
      })
      .addCase(createWorker.pending, (state) => {
        state.saving = true
        state.error = null
      })
      .addCase(createWorker.fulfilled, (state, action) => {
        state.saving = false
        state.items.push(action.payload)
      })
      .addCase(createWorker.rejected, (state, action) => {
        state.saving = false
        state.error = action.payload || "Xodimni qo'shib bo'lmadi"
      })
      .addCase(deleteWorker.pending, (state, action) => {
        state.deletingId = action.meta.arg
        state.error = null
      })
      .addCase(deleteWorker.fulfilled, (state, action) => {
        state.deletingId = null
        state.items = state.items.filter(
          (worker) => String(worker.id) !== String(action.payload),
        )
      })
      .addCase(deleteWorker.rejected, (state, action) => {
        state.deletingId = null
        state.error = action.payload || "Xodimni o'chirib bo'lmadi"
      })
  },
})

export const { clearWorkersError } = workersSlice.actions
export default workersSlice.reducer

export const selectWorkersState = (state) => state.workers
export const selectWorkers = (state) => state.workers.items
export const selectBranches = (state) => state.workers.branches
