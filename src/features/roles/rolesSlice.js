import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import api from '@/api/client'

const offline = "Serverga ulanib bo'lmadi. Server ishga tushirilganini tekshiring."

// Latin slug for the role id: "Ofitsiant" -> "ofitsiant".
function slugify(label) {
  return label
    .toLowerCase()
    .replace(/[ʻʼ'`’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const fetchRoles = createAsyncThunk(
  'roles/fetchRoles',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/roles')
      return Array.isArray(data) ? data : []
    } catch (error) {
      return rejectWithValue(error.response ? "Rollarni olib bo'lmadi" : offline)
    }
  },
  { condition: (_, { getState }) => getState().roles.status !== 'loading' },
)

export const createRole = createAsyncThunk(
  'roles/createRole',
  async (rawLabel, { getState, rejectWithValue }) => {
    const label = rawLabel.trim().replace(/\s+/g, ' ')
    const id = slugify(label)
    const { items } = getState().roles

    if (label.length < 2 || !id) {
      return rejectWithValue("Rol nomi kamida 2 ta lotin harfidan iborat bo'lsin")
    }
    if (
      items.some(
        (role) => role.id === id || role.label.toLowerCase() === label.toLowerCase(),
      )
    ) {
      return rejectWithValue('Bunday rol allaqachon bor')
    }

    try {
      const { data } = await api.post('/roles', { id, label, system: false })
      return data
    } catch (error) {
      return rejectWithValue(error.response ? "Rolni qo'shib bo'lmadi" : offline)
    }
  },
)

export const deleteRole = createAsyncThunk(
  'roles/deleteRole',
  async (role, { getState, rejectWithValue }) => {
    if (role.system) {
      return rejectWithValue("Tizim rolini o'chirib bo'lmaydi")
    }
    const used = getState().workers.items.filter((worker) => worker.role === role.id)
    if (used.length > 0) {
      return rejectWithValue(
        `${used.length} ta xodimda shu rol bor. Avval ularning lavozimini o'zgartiring.`,
      )
    }

    try {
      await api.delete(`/roles/${role.id}`)
      return role.id
    } catch (error) {
      return rejectWithValue(error.response ? "Rolni o'chirib bo'lmadi" : offline)
    }
  },
)

const rolesSlice = createSlice({
  name: 'roles',
  initialState: { items: [], status: 'idle', saving: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoles.pending, (state) => {
        state.status = 'loading'
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchRoles.rejected, (state) => {
        state.status = 'failed'
      })
      .addCase(createRole.pending, (state) => {
        state.saving = true
      })
      .addCase(createRole.fulfilled, (state, action) => {
        state.saving = false
        state.items.push(action.payload)
      })
      .addCase(createRole.rejected, (state) => {
        state.saving = false
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.items = state.items.filter((role) => role.id !== action.payload)
      })
  },
})

export default rolesSlice.reducer

export const selectRolesState = (state) => state.roles
