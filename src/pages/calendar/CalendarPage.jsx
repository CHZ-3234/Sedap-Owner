import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiCalendar, FiChevronLeft, FiChevronRight, FiFileText, FiTrendingUp, FiZap } from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import BranchFilter from '@/components/dashboard/BranchFilter'
import { fetchSales, selectOrders } from '@/features/sales/salesSlice'
import { fetchDirectory, selectBranches } from '@/features/workers/workersSlice'
import { orderTotal } from '@/utils/analytics'
import { MONTH_NAMES, WEEKDAYS_MON, buildMonthGrid } from '@/utils/calendar'
import { getDelay } from '@/utils/delays'
import { formatDate, formatSum, formatTime, getStatusMeta } from '@/utils/formatters'
import { dateKey } from '@/utils/schedule'

export default function CalendarPage() {
  const dispatch = useDispatch()
  const orders = useSelector(selectOrders)
  const branches = useSelector(selectBranches)

  const [cursor, setCursor] = useState(() => {
    const now = new Date()
    return { year: now.getFullYear(), month: now.getMonth() }
  })
  const [branchValue, setBranchValue] = useState('all')
  const [todayKey] = useState(() => dateKey(new Date()))
  const [selected, setSelected] = useState(todayKey)

  useEffect(() => {
    dispatch(fetchSales())
    dispatch(fetchDirectory())
  }, [dispatch])

  const branchId = branchValue === 'all' ? null : branchValue
  const grid = useMemo(
    () => buildMonthGrid(orders, { ...cursor, branchId }),
    [orders, cursor, branchId],
  )

  const selectedCell = grid.cells.find((cell) => cell.key === selected)
  const dayOrders = useMemo(
    () =>
      [...(selectedCell?.orders || [])].sort(
        (a, b) => new Date(a.orderedAt) - new Date(b.orderedAt),
      ),
    [selectedCell],
  )

  const move = (step) =>
    setCursor(({ year, month }) => {
      const date = new Date(year, month + step, 1)
      return { year: date.getFullYear(), month: date.getMonth() }
    })

  const goToday = () => {
    const now = new Date()
    setCursor({ year: now.getFullYear(), month: now.getMonth() })
    setSelected(dateKey(now))
  }

  const branchName = (id) => branches.find((b) => String(b.id) === String(id))?.name || '—'

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Boshqaruv"
        title="Taqvim"
        subtitle="Har kuni nechta buyurtma olingani. Kunni bossangiz o'sha kunning buyurtmalari ochiladi."
        actions={<BranchFilter branches={branches} value={branchValue} onChange={setBranchValue} />}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Oyda buyurtmalar" value={`${grid.total} ta`} icon={FiFileText} />
        <StatCard
          label="Oy tushumi"
          value={formatSum(grid.revenue)}
          hint="Faqat to'langan"
          icon={FiTrendingUp}
        />
        <StatCard
          label="Eng gavjum kun"
          value={grid.busiest ? `${grid.busiest.day}-kun · ${grid.busiest.count} ta` : '—'}
          icon={FiZap}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section className="surface p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <FiCalendar className="size-4.5 text-primary" />
              {MONTH_NAMES[cursor.month]} {cursor.year}
            </h2>
            <div className="flex items-center gap-1.5">
              <button type="button" onClick={() => move(-1)} aria-label="Oldingi oy" className="btn btn-ghost btn-sm btn-square border-base-300">
                <FiChevronLeft className="size-4" />
              </button>
              <button type="button" onClick={goToday} className="btn btn-ghost btn-sm border-base-300 text-xs">
                Bugun
              </button>
              <button type="button" onClick={() => move(1)} aria-label="Keyingi oy" className="btn btn-ghost btn-sm btn-square border-base-300">
                <FiChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {WEEKDAYS_MON.map((name) => (
              <div key={name} className="pb-1 text-center text-[11px] font-extrabold uppercase text-base-content/40">
                {name}
              </div>
            ))}

            {grid.cells.map((cell) => {
              const intensity = grid.maxCount > 0 ? cell.count / grid.maxCount : 0
              const isSelected = cell.key === selected
              const isToday = cell.key === todayKey

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelected(cell.key)}
                  style={
                    cell.inMonth && cell.count > 0
                      ? {
                          backgroundColor: `color-mix(in oklch, var(--color-primary) ${Math.round(8 + intensity * 30)}%, transparent)`,
                        }
                      : undefined
                  }
                  className={`flex aspect-square flex-col justify-between rounded-xl border p-1.5 text-left transition sm:p-2 ${
                    cell.inMonth ? 'border-base-300/70 hover:border-primary/50' : 'border-transparent opacity-30'
                  } ${isSelected ? 'ring-2 ring-primary' : ''}`}
                >
                  <span
                    className={`text-[11px] font-bold sm:text-xs ${
                      isToday
                        ? 'grid size-5 place-items-center rounded-full bg-primary text-primary-content'
                        : 'text-base-content/60'
                    }`}
                  >
                    {cell.day}
                  </span>
                  {cell.count > 0 && (
                    <span className="text-right">
                      <span className="block text-base font-extrabold leading-none sm:text-xl">{cell.count}</span>
                      {cell.cancelled > 0 && (
                        <span className="hidden text-[10px] font-bold text-error sm:block">
                          {cell.cancelled} bekor
                        </span>
                      )}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </section>

        <section className="surface flex max-h-[640px] flex-col">
          <div className="border-b border-base-300/60 p-4">
            <h2 className="text-sm font-extrabold">{formatDate(selected)}</h2>
            <p className="mt-0.5 text-xs font-medium text-base-content/50">
              {dayOrders.length} ta buyurtma
              {selectedCell?.revenue > 0 && ` · ${formatSum(selectedCell.revenue)}`}
            </p>
          </div>

          {dayOrders.length === 0 ? (
            <EmptyState
              className="border-0 shadow-none"
              title="Buyurtma yo'q"
              description="Bu kunda buyurtma olinmagan."
            />
          ) : (
            <ul className="divide-y divide-base-300/50 overflow-y-auto">
              {dayOrders.map((order) => {
                const meta = getStatusMeta(order.status)
                const delay = getDelay(order)

                return (
                  <li key={order.id} className="px-4 py-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold">
                        {formatTime(order.orderedAt)} · {order.customerName || 'Mijoz'}
                      </span>
                      <span className="font-bold text-primary">{formatSum(orderTotal(order))}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className={`rounded-full px-2 py-0.5 font-bold ${meta.className}`}>{meta.label}</span>
                      {delay.state === 'late' && (
                        <span className="rounded-full bg-error/10 px-2 py-0.5 font-bold text-error">
                          Kechikdi {delay.lateMin} daq
                        </span>
                      )}
                      <span className="font-medium text-base-content/45">
                        {branchName(order.branchId)}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
