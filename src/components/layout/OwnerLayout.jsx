import { useEffect, useRef, useState } from 'react'
import { useDispatch } from 'react-redux'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import Sidebar from '@/components/layout/Sidebar'
import { fetchDirectory } from '@/features/workers/workersSlice'

const currentYear = new Date().getFullYear()

export default function OwnerLayout() {
  const dispatch = useDispatch()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const scrollRef = useRef(null)
  const { pathname, hash } = useLocation()

  // The panel scrolls, not the window: reset it on page change (hash links scroll themselves).
  useEffect(() => {
    if (!hash) scrollRef.current?.scrollTo({ top: 0 })
  }, [pathname, hash])

  useEffect(() => {
    dispatch(fetchDirectory())
  }, [dispatch])

  return (
    <div className="drawer lg:drawer-open">
      <input
        id="owner-drawer"
        type="checkbox"
        className="drawer-toggle"
        checked={sidebarOpen}
        onChange={(event) => setSidebarOpen(event.target.checked)}
      />

      {/* Dark frame (same color as the sidebar) with the page as one rounded panel inside it. */}
      <div className="drawer-content flex h-dvh flex-col bg-sidebar lg:py-2 lg:pr-2">
        <div
          ref={scrollRef}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-panel lg:rounded-box"
        >
          <Navbar onMenu={() => setSidebarOpen(true)} />

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-[1500px]">
              <Outlet />
            </div>
          </main>

          <footer className="px-4 pb-5 pt-2 text-center text-[10px] font-semibold text-base-content/35 sm:px-6 lg:px-8">
            © {currentYear} Sedap · Owner panel
          </footer>
        </div>
      </div>

      <div className="drawer-side z-40">
        <label
          htmlFor="owner-drawer"
          aria-label="Menyuni yopish"
          className="drawer-overlay"
        />
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>
    </div>
  )
}
