import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link, matchPath, useLocation } from 'react-router-dom'
import { FiLogOut, FiMenu, FiUser } from 'react-icons/fi'
import NotificationBell from '@/components/layout/NotificationBell'
import { navigation } from '@/config/navigation'
import { selectUser } from '@/features/auth/authSlice'
import useLogout from '@/hooks/useLogout'
import { formatDate, getInitials } from '@/utils/formatters'

const initialNow = new Date()

function Clock() {
  const [now, setNow] = useState(initialNow)

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  return (
    <div className="hidden items-center gap-2 rounded-full bg-base-200 px-3 py-1.5 text-xs font-bold sm:flex">
      <span className="text-base-content/50">{formatDate(now, { noYear: true })}</span>
      <span className="h-3 w-px bg-base-300" />
      <span className="tabular-nums">{time}</span>
    </div>
  )
}

function usePageInfo() {
  const { pathname } = useLocation()
  return (
    navigation.find((item) => matchPath({ path: item.to, end: Boolean(item.end) }, pathname)) || {
      label: 'Owner panel',
    }
  )
}

export default function Navbar({ onMenu }) {
  const user = useSelector(selectUser)
  const handleLogout = useLogout()
  const page = usePageInfo()

  return (
    <header className="sticky top-0 z-30 border-b border-base-300/60 bg-panel/85 backdrop-blur-lg">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenu}
          className="btn btn-square btn-ghost btn-sm lg:hidden"
          aria-label="Menyuni ochish"
        >
          <FiMenu className="size-5" />
        </button>

        <nav aria-label="Joylashuv" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden font-semibold text-base-content/40 sm:inline">Sedap</span>
          <span className="hidden text-base-content/25 sm:inline">/</span>
          <span className="truncate font-extrabold">{page.label}</span>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Clock />
          <NotificationBell />

          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              aria-label="Profil menyusi"
              className="avatar avatar-placeholder cursor-pointer"
            >
              <div className="w-9 rounded-full bg-primary text-primary-content ring-2 ring-base-100 transition hover:ring-primary/30">
                <span className="text-xs font-extrabold">{getInitials(user?.fullName)}</span>
              </div>
            </div>

            <ul
              tabIndex={0}
              className="dropdown-content menu z-50 mt-2 w-56 gap-1 rounded-box border border-base-300/70 bg-base-100 p-2 shadow-xl"
            >
              <li className="menu-title px-3 py-1">
                <span className="text-xs font-extrabold normal-case text-base-content">{user?.fullName}</span>
                <span className="text-[11px] font-medium normal-case">{user?.email}</span>
              </li>
              <li>
                <Link to="/profile" onClick={() => document.activeElement?.blur()}>
                  <FiUser className="size-4" />
                  Profil
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-error hover:bg-error/10 hover:text-error"
                >
                  <FiLogOut className="size-4" />
                  Tizimdan chiqish
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  )
}
