import { Route, Routes } from 'react-router-dom'
import OwnerLayout from '@/components/layout/OwnerLayout'
import LoginPage from '@/pages/auth/LoginPage'
import BranchesPage from '@/pages/branches/BranchesPage'
import NotFoundPage from '@/pages/NotFoundPage'
import ProfilePage from '@/pages/profile/ProfilePage'
import SalesPage from '@/pages/sales/SalesPage'
import WorkersPage from '@/pages/workers/WorkersPage'
import ProtectedRoute from '@/routes/ProtectedRoute'
import PublicRoute from '@/routes/PublicRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<OwnerLayout />}>
          <Route index element={<SalesPage />} />
          <Route path="workers" element={<WorkersPage />} />
          <Route path="branches" element={<BranchesPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
