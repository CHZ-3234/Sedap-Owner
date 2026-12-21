import { combineReducers, configureStore } from '@reduxjs/toolkit'
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  createTransform,
  persistReducer,
  persistStore,
} from 'redux-persist'
import attendanceReducer from '@/features/attendance/attendanceSlice'
import authReducer from '@/features/auth/authSlice'
import payrollReducer from '@/features/payroll/payrollSlice'
import productsReducer from '@/features/products/productsSlice'
import rolesReducer from '@/features/roles/rolesSlice'
import settingsReducer from '@/features/settings/settingsSlice'
import salesReducer from '@/features/sales/salesSlice'
import workersReducer from '@/features/workers/workersSlice'

const storage = {
  getItem: (key) => Promise.resolve(window.localStorage.getItem(key)),
  setItem: (key, value) =>
    Promise.resolve(window.localStorage.setItem(key, value)),
  removeItem: (key) => Promise.resolve(window.localStorage.removeItem(key)),
}

const authTransform = createTransform(
  (inboundState) => ({
    user: inboundState.user,
    token: inboundState.token,
  }),
  (outboundState) => ({
    ...outboundState,
    status: 'idle',
    error: null,
  }),
  { whitelist: ['auth'] },
)

const rootReducer = combineReducers({
  auth: authReducer,
  workers: workersReducer,
  sales: salesReducer,
  products: productsReducer,
  roles: rolesReducer,
  settings: settingsReducer,
  attendance: attendanceReducer,
  payroll: payrollReducer,
})

const persistConfig = {
  key: 'sedap-owner',
  version: 1,
  storage,
  whitelist: ['auth'],
  transforms: [authTransform],
}

const persistedReducer = persistReducer(persistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
})

export const persistor = persistStore(store)
