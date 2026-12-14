import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiLogOut } from 'react-icons/fi'
import Logo from '@/components/common/Logo'
import { navigation } from '@/config/navigation'
import { selectUser } from '@/features/auth/authSlice'
import useLogout from '@/hooks/useLogout'
import useSlowProductAlerts from '@/hooks/useSlowProductAlerts'
import { getInitials, roleLabels } from '@/utils/formatters'

export default function Sidebar({ onNavigate }) {
  const user = useSelector(selectUser)
  const handleLogout = useLogout()
  const { alerts } = useSlowProductAlerts()

  // Unhandled unsold products are shown as a badge on the Dashboard link.
  const badges = { '/': alerts.length }

  return (
    <aside className="flex h-full w-64 flex-col bg-sidebar text-neutral-content">
      <div className="flex h-16 shrink-0 items-center px-6">
        <Logo inverse />
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        <p className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-[0.22em] text-neutral-content/35">
          Menyu
        </p>

        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
          >
            <Icon className="size-[18px] shrink-0" />
            <span className="flex-1">{label}</span>
            {badges[to] > 0 && (
              <span
                className="grid min-w-5 place-items-center rounded-full bg-error px-1.5 text-[10px] font-extrabold leading-5 text-error-content"
                title={`${badges[to]} ta mahsulot uzoq sotilmayapti`}
              >
                {badges[to]}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-field px-2 py-2">
          <div className="avatar avatar-placeholder">
            <div className="w-9 rounded-full bg-secondary text-secondary-content">
              <span className="text-xs font-extrabold">{getInitials(user?.fullName)}</span>
            </div>
          </div>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-bold">{user?.fullName}</p>
            <p className="text-[11px] text-neutral-content/45">
              {roleLabels[user?.role] || 'Owner'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-square btn-ghost btn-sm text-neutral-content/60 hover:bg-white/10 hover:text-neutral-content"
            aria-label="Tizimdan chiqish"
            title="Tizimdan chiqish"
          >
            <FiLogOut className="size-4" />
          </button>
        </div>
      </div>
    </aside>
  )
}
