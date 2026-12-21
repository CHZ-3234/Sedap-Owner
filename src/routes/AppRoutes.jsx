import { Route, Routes } from 'react-router-dom'
import OwnerLayout from '@/components/layout/OwnerLayout'
import LoginPage from '@/pages/auth/LoginPage'
import AttendancePage from '@/pages/attendance/AttendancePage'
import BranchDetailPage from '@/pages/branches/BranchDetailPage'
import BranchesPage from '@/pages/branches/BranchesPage'
import AnalyticsPage from '@/pages/analytics/AnalyticsPage'
import CalendarPage from '@/pages/calendar/CalendarPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import FoodDetailPage from '@/pages/foods/FoodDetailPage'
import FoodsPage from '@/pages/foods/FoodsPage'
import NotFoundPage from '@/pages/NotFoundPage'
import OrdersPage from '@/pages/orders/OrdersPage'
import PayrollPage from '@/pages/payroll/PayrollPage'
import ProfilePage from '@/pages/profile/ProfilePage'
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
          <Route index element={<DashboardPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="foods" element={<FoodsPage />} />
          <Route path="foods/:id" element={<FoodDetailPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="workers" element={<WorkersPage />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="payroll" element={<PayrollPage />} />
          <Route path="branches" element={<BranchesPage />} />
          <Route path="branches/:id" element={<BranchDetailPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
