import { useMemo } from 'react'
import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import {
  FiActivity,
  FiDatabase,
  FiTrendingUp,
  FiUsers,
} from 'react-icons/fi'
import Logo from '@/components/common/Logo'
import { navigation } from '@/config/navigation'
import { selectOrders, selectSales } from '@/features/sales/salesSlice'
import { selectWorkers } from '@/features/workers/workersSlice'
import { buildTodayHighlights } from '@/utils/analytics'
import { formatCompactSum, formatTime } from '@/utils/formatters'

export default function Sidebar({ onNavigate }) {
  const orders = useSelector(selectOrders)
  const workers = useSelector(selectWorkers)
  const { status, fetchedAt } = useSelector(selectSales)

  const today = useMemo(() => buildTodayHighlights(orders, {}), [orders])

  return (
    <aside className="flex h-full w-72 flex-col border-r border-base-300/70 bg-base-100">
      <div className="flex h-16 shrink-0 items-center border-b border-base-300/70 px-5">
        <Logo />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        <p className="px-3 pb-2 pt-1 text-[10px] font-extrabold uppercase tracking-[0.22em] text-base-content/35">
          Boshqaruv
        </p>

        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active' : ''}`
            }
          >
            <Icon className="size-[18px]" />
            <span className="flex-1">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-base-300/70 p-4">
        <div className="rounded-field bg-base-200/70 p-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-base-content/50">
              <FiTrendingUp className="size-3.5" />
              Bugungi tushum
            </span>
            <span className="inline-flex items-center gap-1.5 text-success">
              <span className="size-1.5 animate-pulse rounded-full bg-success" />
              Live
            </span>
          </div>
          <p className="mt-2 text-base font-extrabold tracking-tight">
            {formatCompactSum(today.revenue)} so'm
          </p>
          <p className="text-xs text-base-content/50">
            {today.customers} mijoz · {today.orders} chek
          </p>
        </div>

        <div className="space-y-1.5 rounded-field border border-base-300/70 p-3 text-[10px] font-semibold">
          <div className="flex items-center justify-between text-base-content/45">
            <span className="inline-flex items-center gap-1.5">
              <FiUsers className="size-3" />
              Xodimlar
            </span>
            <span className="text-base-content/70">{workers.length} ta</span>
          </div>
          <div className="flex items-center justify-between text-base-content/45">
            <span className="inline-flex items-center gap-1.5">
              {status === 'loading' ? (
                <span className="loading loading-spinner loading-xs text-primary" />
              ) : (
                <FiDatabase className="size-3" />
              )}
              Ma'lumot holati
            </span>
            <span
              className={status === 'failed' ? 'text-error' : 'text-success'}
            >
              {status === 'loading'
                ? 'Yuklanmoqda'
                : status === 'failed'
                  ? 'Xatolik'
                  : 'Sinxron'}
            </span>
          </div>
          <div className="flex items-center justify-between text-base-content/45">
            <span className="inline-flex items-center gap-1.5">
              <FiActivity className="size-3" />
              Oxirgi yangilanish
            </span>
            <span className="tabular-nums text-base-content/70">
              {fetchedAt ? formatTime(fetchedAt) : '—'}
            </span>
          </div>
        </div>

        <p className="text-center text-[10px] font-semibold text-base-content/35">
          Sedap POS · Owner v0.1.0
        </p>
      </div>
    </aside>
  )
}
