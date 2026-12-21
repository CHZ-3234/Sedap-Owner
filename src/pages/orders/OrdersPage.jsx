import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiAlertTriangle, FiClipboard, FiClock, FiLoader, FiRefreshCw } from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import BranchFilter from '@/components/dashboard/BranchFilter'
import { fetchSales, selectOrders, selectSales } from '@/features/sales/salesSlice'
import { fetchSettings, selectSettings } from '@/features/settings/settingsSlice'
import { fetchDirectory, selectBranches, selectWorkers } from '@/features/workers/workersSlice'
import { matchesBranch, orderTotal } from '@/utils/analytics'
import { getDelay } from '@/utils/delays'
import { formatDate, formatSum, formatTime, getStatusMeta, statusMeta } from '@/utils/formatters'
import { dateKey } from '@/utils/schedule'

const REFRESH_MS = 30 * 1000
const ROW_LIMIT = 200

function periodMatches(order, mode, value) {
  if (mode === 'all') return true
  const key = dateKey(new Date(order.orderedAt))
  return mode === 'day' ? key === value : key.startsWith(value)
}

function DelayCell({ delay, order }) {
  if (delay.state === 'late') {
    return (
      <span className="inline-flex flex-col">
        <span className="inline-flex items-center gap-1 font-extrabold text-error">
          <FiAlertTriangle className="size-3.5" />
          {delay.overdue ? `${delay.lateMin} daq o'tdi` : `Kechikdi ${delay.lateMin} daq`}
        </span>
        <span className="text-[10px] font-medium text-base-content/40">
          {delay.overdue ? 'hali tayyor emas' : `${delay.durationMin} daqiqada tayyor`}
        </span>
      </span>
    )
  }
  if (delay.state === 'ontime') {
    return (
      <span className="font-bold text-success">
        O'z vaqtida <span className="text-base-content/40">· {delay.durationMin} daq</span>
      </span>
    )
  }
  if (delay.state === 'waiting') {
    return (
      <span className="font-bold text-base-content/60">
        Jarayonda
        {order.dueAt && (
          <span className="text-base-content/40"> · {formatTime(order.dueAt)} gacha</span>
        )}
      </span>
    )
  }
  return <span className="text-base-content/30">—</span>
}

export default function OrdersPage() {
  const dispatch = useDispatch()
  const orders = useSelector(selectOrders)
  const branches = useSelector(selectBranches)
  const workers = useSelector(selectWorkers)
  const settings = useSelector(selectSettings)
  const { status } = useSelector(selectSales)

  const [now, setNow] = useState(() => new Date())
  const [branchValue, setBranchValue] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')
  const [onlyLate, setOnlyLate] = useState(false)
  const [mode, setMode] = useState('day')
  const [day, setDay] = useState(() => dateKey(new Date()))
  const [month, setMonth] = useState(() => dateKey(new Date()).slice(0, 7))

  useEffect(() => {
    const load = () => {
      dispatch(fetchSales())
      setNow(new Date())
    }
    dispatch(fetchDirectory())
    dispatch(fetchSettings())
    load()
    const timer = setInterval(load, REFRESH_MS)
    return () => clearInterval(timer)
  }, [dispatch])

  const rows = useMemo(() => {
    const value = mode === 'day' ? day : month
    return orders
      .filter((order) => matchesBranch(order, branchValue))
      .filter((order) => periodMatches(order, mode, value))
      .filter((order) => statusFilter === 'all' || order.status === statusFilter)
      .map((order) => ({ order, delay: getDelay(order, settings, now) }))
      .filter((row) => !onlyLate || row.delay.state === 'late')
      .sort((a, b) => new Date(b.order.orderedAt) - new Date(a.order.orderedAt))
  }, [orders, branchValue, mode, day, month, statusFilter, onlyLate, settings, now])

  const summary = useMemo(() => {
    const late = rows.filter((row) => row.delay.state === 'late')
    return {
      total: rows.length,
      late: late.length,
      overdueNow: late.filter((row) => row.delay.overdue).length,
      active: rows.filter((row) => ['pending', 'preparing'].includes(row.order.status)).length,
    }
  }, [rows])

  const nameOf = (id) => workers.find((w) => w.id === id)?.fullName || '—'
  const branchName = (id) => branches.find((b) => String(b.id) === String(id))?.name || '—'
  const loading = status === 'loading' && orders.length === 0

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Boshqaruv"
        title="Buyurtmalar"
        subtitle={`Tushgan buyurtmalar holati va kechikishi bilan. Muddat: ${settings.baseDeadlineMin} daqiqa + oshpazning navbatidagi har bir buyurtma uchun ${settings.extraPerOrderMin} daqiqa. Sahifa har 30 soniyada yangilanadi.`}
        actions={
          <>
            <BranchFilter branches={branches} value={branchValue} onChange={setBranchValue} />
            <button
              type="button"
              onClick={() => {
                dispatch(fetchSales())
                setNow(new Date())
              }}
              className="btn btn-ghost btn-sm gap-2 border-base-300"
            >
              <FiRefreshCw className={`size-3.5 ${status === 'loading' ? 'animate-spin' : ''}`} />
              Yangilash
            </button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Buyurtmalar" value={`${summary.total} ta`} hint="Tanlangan davrda" icon={FiClipboard} />
        <StatCard label="Jarayonda" value={`${summary.active} ta`} hint="Kutilmoqda va tayyorlanmoqda" icon={FiLoader} />
        <StatCard
          label="Kechikkanlar"
          value={`${summary.late} ta`}
          hint={summary.total ? `${((summary.late / summary.total) * 100).toFixed(0)}% buyurtma` : undefined}
          icon={FiClock}
          danger={summary.late > 0}
        />
        <StatCard
          label="Hozir kechikmoqda"
          value={`${summary.overdueNow} ta`}
          hint="Muddat o'tgan, hali tayyor emas"
          icon={FiAlertTriangle}
          danger={summary.overdueNow > 0}
        />
      </div>

      <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
        <div className="inline-flex gap-1 rounded-full border border-base-300/70 bg-base-100 p-1">
          {[
            { id: 'day', label: 'Kun' },
            { id: 'month', label: 'Oy' },
            { id: 'all', label: 'Hammasi' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                mode === item.id
                  ? 'bg-primary text-primary-content shadow-sm'
                  : 'text-base-content/55 hover:bg-base-200'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {mode === 'day' && (
          <input
            type="date"
            value={day}
            onChange={(event) => event.target.value && setDay(event.target.value)}
            className="input input-sm border-base-300 bg-base-100 text-xs font-bold"
          />
        )}
        {mode === 'month' && (
          <input
            type="month"
            value={month}
            onChange={(event) => event.target.value && setMonth(event.target.value)}
            className="input input-sm border-base-300 bg-base-100 text-xs font-bold"
          />
        )}

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Holat bo'yicha filtr"
          className="select select-sm border-base-300 bg-base-100 text-xs font-bold"
        >
          <option value="all">Barcha holatlar</option>
          {Object.entries(statusMeta).map(([key, meta]) => (
            <option key={key} value={key}>
              {meta.label}
            </option>
          ))}
        </select>

        <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-base-content/70">
          <input
            type="checkbox"
            checked={onlyLate}
            onChange={(event) => setOnlyLate(event.target.checked)}
            className="checkbox checkbox-error checkbox-xs"
          />
          Faqat kechikkanlar
        </label>
      </div>

      {loading && <div className="surface h-60 animate-pulse" />}

      {!loading && rows.length === 0 && (
        <EmptyState
          icon={FiClipboard}
          title="Buyurtma topilmadi"
          description="Tanlangan davr va filtrlar bo'yicha buyurtma yo'q."
        />
      )}

      {rows.length > 0 && (
        <section className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                  <th>№</th>
                  <th>Vaqt</th>
                  <th>Filial</th>
                  <th>Mijoz</th>
                  <th>Taomlar</th>
                  <th className="text-right">Summa</th>
                  <th>Oshpaz</th>
                  <th>Holat</th>
                  <th>Muddat</th>
                </tr>
              </thead>
              <tbody>
                {rows.slice(0, ROW_LIMIT).map(({ order, delay }) => {
                  const meta = getStatusMeta(order.status)
                  const items = (order.items || [])
                    .map((item) => `${item.name} ×${item.qty}`)
                    .join(', ')

                  return (
                    <tr key={order.id} className={delay.state === 'late' ? 'bg-error/5' : ''}>
                      <td className="font-bold">#{order.id}</td>
                      <td className="whitespace-nowrap text-xs">
                        <span className="font-bold">{formatTime(order.orderedAt)}</span>
                        <span className="block text-[10px] text-base-content/40">
                          {formatDate(order.orderedAt, { short: true, noYear: true })}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-xs">{branchName(order.branchId)}</td>
                      <td className="text-xs font-semibold">
                        {order.customerName || '—'}
                        <span className="block text-[10px] font-medium text-base-content/40">
                          {order.type === 'dine-in' ? `Stol ${order.table ?? ''}` : 'Olib ketish'}
                        </span>
                      </td>
                      <td className="max-w-56 truncate text-xs text-base-content/60" title={items}>
                        {items}
                      </td>
                      <td className="whitespace-nowrap text-right text-xs font-extrabold">
                        {formatSum(orderTotal(order))}
                      </td>
                      <td className="whitespace-nowrap text-xs">{nameOf(order.cookerId)}</td>
                      <td>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${meta.className}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-xs">
                        <DelayCell delay={delay} order={order} />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          {rows.length > ROW_LIMIT && (
            <p className="border-t border-base-300/60 px-4 py-2.5 text-center text-xs font-medium text-base-content/45">
              Dastlabki {ROW_LIMIT} ta ko'rsatildi, jami {rows.length} ta. Davrni qisqartiring.
            </p>
          )}
        </section>
      )}
    </div>
  )
}
