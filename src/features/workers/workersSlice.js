import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit'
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
        // Deleted branches are kept on the server (soft delete) so their
        // orders stay in history; the panel simply does not list them.
        branches: Array.isArray(branchesResponse.data)
          ? branchesResponse.data.filter((branch) => branch.status !== 'deleted')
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
        salary: payload.salary ?? 0,
        schedule: payload.schedule || 'daily',
        shiftStartDate: payload.shiftStartDate || null,
        faceDescriptor: null,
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

// Soft delete: the worker disappears from the lists and cannot log in, but the
// attendance, payroll and order history keep pointing at them. (json-server's
// DELETE would also erase every record that has this `workerId`.)
export const deleteWorker = createAsyncThunk(
  'workers/deleteWorker',
  async (id, { rejectWithValue }) => {
    try {
      const now = new Date().toISOString()
      const { data } = await api.patch(`/workers/${id}`, {
        status: 'deleted',
        deletedAt: now,
        updatedAt: now,
        faceDescriptor: null,
      })
      return data
    } catch (error) {
      return rejectWithValue(
        resolveError(error, "Xodimni o'chirib bo'lmadi. Qayta urinib ko'ring."),
      )
    }
  },
)

export const updateWorker = createAsyncThunk(
  'workers/updateWorker',
  async ({ id, changes }, { getState, rejectWithValue }) => {
    try {
      const others = getState().workers.items.filter(
        (worker) => String(worker.id) !== String(id),
      )
      if (changes.email && others.some((worker) => worker.email === changes.email)) {
        return rejectWithValue('Bu email bilan xodim allaqachon mavjud')
      }
      if (changes.phone && others.some((worker) => worker.phone === changes.phone)) {
        return rejectWithValue('Bu telefon raqami allaqachon mavjud')
      }

      const { data } = await api.patch(`/workers/${id}`, {
        ...changes,
        updatedAt: new Date().toISOString(),
      })
      return data
    } catch (error) {
      return rejectWithValue(
        resolveError(error, "Xodimni saqlab bo'lmadi. Qayta urinib ko'ring."),
      )
    }
  },
)

function branchCodeTaken(branches, code, exceptId) {
  return branches.some(
    (branch) =>
      String(branch.id) !== String(exceptId) &&
      String(branch.code).toUpperCase() === code.toUpperCase(),
  )
}

export const createBranch = createAsyncThunk(
  'workers/createBranch',
  async (payload, { getState, rejectWithValue }) => {
    if (branchCodeTaken(getState().workers.branches, payload.code)) {
      return rejectWithValue(`"${payload.code}" kodi band. Boshqa kod tanlang.`)
    }
    try {
      const { data } = await api.post('/branches', {
        ...payload,
        status: 'active',
        createdAt: new Date().toISOString(),
      })
      return data
    } catch (error) {
      return rejectWithValue(resolveError(error, "Filialni qo'shib bo'lmadi."))
    }
  },
)

export const updateBranch = createAsyncThunk(
  'workers/updateBranch',
  async ({ id, changes }, { getState, rejectWithValue }) => {
    if (changes.code && branchCodeTaken(getState().workers.branches, changes.code, id)) {
      return rejectWithValue(`"${changes.code}" kodi band. Boshqa kod tanlang.`)
    }
    try {
      const { data } = await api.patch(`/branches/${id}`, changes)
      return data
    } catch (error) {
      return rejectWithValue(resolveError(error, "Filialni saqlab bo'lmadi."))
    }
  },
)

// A branch with workers cannot be deleted; its orders stay for history.
export const deleteBranch = createAsyncThunk(
  'workers/deleteBranch',
  async (id, { rejectWithValue }) => {
    try {
      const { data: staff } = await api.get('/workers', { params: { branchId: id } })
      if (Array.isArray(staff) && staff.length > 0) {
        return rejectWithValue(
          `Filialda ${staff.length} ta xodim bor. Avval ularni boshqa filialga o'tkazing.`,
        )
      }
      // Soft delete: json-server's DELETE would cascade-remove every order
      // with this branchId, and those orders must stay in reports.
      await api.patch(`/branches/${id}`, {
        status: 'deleted',
        deletedAt: new Date().toISOString(),
      })
      return id
    } catch (error) {
      return rejectWithValue(resolveError(error, "Filialni o'chirib bo'lmadi."))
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
      .addCase(updateWorker.pending, (state) => {
        state.saving = true
      })
      .addCase(updateWorker.fulfilled, (state, action) => {
        state.saving = false
        state.items = state.items.map((worker) =>
          String(worker.id) === String(action.payload.id) ? action.payload : worker,
        )
      })
      .addCase(updateWorker.rejected, (state) => {
        state.saving = false
      })
      .addCase(createBranch.fulfilled, (state, action) => {
        state.branches.push(action.payload)
      })
      .addCase(updateBranch.fulfilled, (state, action) => {
        state.branches = state.branches.map((branch) =>
          String(branch.id) === String(action.payload.id) ? action.payload : branch,
        )
      })
      .addCase(deleteBranch.fulfilled, (state, action) => {
        state.branches = state.branches.filter(
          (branch) => String(branch.id) !== String(action.payload),
        )
      })
      .addCase(deleteWorker.pending, (state, action) => {
        state.deletingId = action.meta.arg
        state.error = null
      })
      .addCase(deleteWorker.fulfilled, (state, action) => {
        state.deletingId = null
        state.items = state.items.map((worker) =>
          String(worker.id) === String(action.payload.id) ? action.payload : worker,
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
// Everyone, including deleted workers (needed for history: payroll, attendance, orders).
export const selectWorkers = (state) => state.workers.items
// Workers shown in lists and counted as staff.
export const selectLiveWorkers = createSelector([selectWorkers], (items) =>
  items.filter((worker) => worker.status !== 'deleted'),
)
export const selectBranches = (state) => state.workers.branches
