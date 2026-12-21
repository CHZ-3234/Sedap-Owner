import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowLeft,
  FiCalendar,
  FiCreditCard,
  FiEdit2,
  FiFileText,
  FiMapPin,
  FiPhone,
  FiTrash2,
  FiTrendingUp,
  FiUsers,
  FiXCircle,
} from 'react-icons/fi'
import BranchFormModal from '@/components/branches/BranchFormModal'
import DeleteBranchDialog from '@/components/branches/DeleteBranchDialog'
import EmptyState from '@/components/common/EmptyState'
import StatCard from '@/components/common/StatCard'
import PeriodTabs from '@/components/dashboard/PeriodTabs'
import RevenueChart from '@/components/dashboard/RevenueChart'
import { fetchSales, selectOrders } from '@/features/sales/salesSlice'
import {
  deleteBranch,
  fetchDirectory,
  selectBranches,
  selectLiveWorkers,
  selectWorkersState,
  updateBranch,
} from '@/features/workers/workersSlice'
import useRoles from '@/hooks/useRoles'
import {
  CANCEL_ALERT_PERCENT,
  buildAnalytics,
  orderTime,
  periodLabels,
  previousLabels,
} from '@/utils/analytics'
import {
  formatDate,
  formatDateTime,
  formatSum,
  getInitials,
  getStatusMeta,
} from '@/utils/formatters'
import { workerStatusMeta } from '@/utils/workers'

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-base-200 text-base-content/50">
        <Icon className="size-3.5" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/40">{label}</p>
        <p className="text-sm font-semibold">{value}</p>
      </div>
    </div>
  )
}

export default function BranchDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const branches = useSelector(selectBranches)
  const workers = useSelector(selectLiveWorkers)
  const orders = useSelector(selectOrders)
  const { status: directoryStatus } = useSelector(selectWorkersState)
  const { label: roleLabel, style: roleStyle } = useRoles()

  const [period, setPeriod] = useState('month')
  const [editOpen, setEditOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (directoryStatus === 'idle') dispatch(fetchDirectory())
    dispatch(fetchSales())
  }, [dispatch, directoryStatus])

  const branch = branches.find((item) => String(item.id) === String(id))
  const staff = useMemo(
    () => workers.filter((worker) => String(worker.branchId) === String(id)),
    [workers, id],
  )

  const analytics = useMemo(
    () => buildAnalytics({ orders, branches, workers, period, branchId: id }),
    [orders, branches, workers, period, id],
  )

  const recent = useMemo(
    () =>
      orders
        .filter((order) => String(order.branchId) === String(id))
        .sort((a, b) => orderTime(b) - orderTime(a))
        .slice(0, 10),
    [orders, id],
  )

  // Orders per worker in the selected period (cashiers take orders).
  const ordersByWorker = useMemo(
    () => Object.fromEntries(analytics.cashiers.map((row) => [String(row.id), row.orders])),
    [analytics.cashiers],
  )

  if (!branch) {
    return directoryStatus === 'succeeded' ? (
      <EmptyState
        icon={FiMapPin}
        title="Filial topilmadi"
        description="Bu filial o'chirilgan yoki manzil noto'g'ri."
        action={
          <Link to="/branches" className="btn btn-primary btn-sm">
            Filiallar ro'yxati
          </Link>
        }
      />
    ) : (
      <div className="grid place-items-center py-20">
        <span className="loading loading-spinner text-primary" />
      </div>
    )
  }

  const { summary, changes } = analytics

  const stats = [
    {
      label: 'Tushum',
      value: formatSum(summary.revenue),
      hint: `${periodLabels[period]} · faqat to'langan`,
      icon: FiTrendingUp,
      trend: changes.revenue,
    },
    {
      label: 'Buyurtmalar',
      value: `${summary.orders} ta`,
      hint: `${summary.paidOrders} ta to'langan`,
      icon: FiFileText,
      trend: changes.orders,
    },
    {
      label: 'Bekor qilinganlar',
      value: `${summary.cancelled} ta · ${summary.cancelRate.toFixed(1)}%`,
      hint: `Yo'qotilgan: ${formatSum(summary.cancelledAmount)}`,
      icon: FiXCircle,
      trend: changes.cancelled,
      invertTrend: true,
      danger: summary.cancelRate > CANCEL_ALERT_PERCENT,
    },
    {
      label: "O'rtacha chek",
      value: formatSum(summary.average),
      hint: "Tushum ÷ to'langan buyurtmalar",
      icon: FiCreditCard,
      trend: changes.average,
    },
  ]

  const handleSave = async (changes) => {
    setBusy(true)
    try {
      await dispatch(updateBranch({ id: branch.id, changes })).unwrap()
      toast.success('Filial saqlandi')
      setEditOpen(false)
    } catch (message) {
      toast.error(message)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async () => {
    setBusy(true)
    try {
      await dispatch(deleteBranch(branch.id)).unwrap()
      toast.success(`${branch.name} o'chirildi`)
      navigate('/branches', { replace: true })
    } catch (message) {
      toast.error(message)
      setBusy(false)
      setDeleteOpen(false)
    }
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <Link
        to="/branches"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-base-content/50 hover:text-primary"
      >
        <FiArrowLeft className="size-3.5" />
        Filiallar
      </Link>

      {/* 1. Branch info */}
      <section className="surface p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-content">
              <FiMapPin className="size-5" />
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight">{branch.name}</h1>
              <p className="mt-1 flex items-center gap-2 text-xs font-semibold text-base-content/50">
                <span className="rounded bg-base-200 px-1.5 py-0.5 font-mono">{branch.code}</span>
                <span className={branch.status === 'active' ? 'text-success' : 'text-base-content/50'}>
                  {branch.status === 'active' ? 'Faol' : 'Faol emas'}
                </span>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="btn btn-sm gap-1.5 border border-base-300 bg-base-100"
            >
              <FiEdit2 className="size-3.5" />
              Tahrirlash
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="btn btn-sm gap-1.5 border border-error/30 bg-base-100 text-error hover:bg-error/10"
            >
              <FiTrash2 className="size-3.5" />
              O'chirish
            </button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 border-t border-base-300/60 pt-5 sm:grid-cols-2 xl:grid-cols-4">
          <InfoItem icon={FiMapPin} label="Manzil" value={branch.address || '—'} />
          <InfoItem icon={FiPhone} label="Telefon" value={branch.phone || '—'} />
          <InfoItem
            icon={FiCalendar}
            label="Ochilgan"
            value={formatDate(branch.openedAt || branch.createdAt)}
          />
          <InfoItem icon={FiUsers} label="Xodimlar" value={`${staff.length} ta`} />
        </div>
      </section>

      {/* 2. Branch statistics */}
      <div className="flex flex-wrap items-center gap-2">
        <PeriodTabs value={period} onChange={setPeriod} />
        <span className="text-[11px] font-semibold text-base-content/40">
          {formatDate(analytics.range.from)} — hozirgacha · faqat shu filial
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} trendLabel={previousLabels[period]} />
        ))}
      </div>

      <RevenueChart chart={analytics.chart} period={period} />

      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        {/* 3. Branch staff */}
        <section className="surface p-5">
          <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
            <FiUsers className="size-4 text-primary" />
            Filial xodimlari
          </h2>
          <p className="mt-1 text-xs text-base-content/45">
            Buyurtmalar soni — {periodLabels[period]}
          </p>

          {staff.length > 0 ? (
            <ul className="mt-4 divide-y divide-base-300/60">
              {staff.map((worker) => {
                const statusMeta = workerStatusMeta[worker.status] || workerStatusMeta.inactive
                return (
                  <li key={worker.id} className="flex items-center gap-3 py-2.5">
                    <div className="avatar avatar-placeholder">
                      <div className="w-8 rounded-full bg-base-200 text-base-content/60">
                        <span className="text-[10px] font-extrabold">{getInitials(worker.fullName)}</span>
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold">{worker.fullName}</p>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${roleStyle(worker.role)}`}
                        >
                          {roleLabel(worker.role)}
                        </span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[9px] font-extrabold uppercase ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-bold tabular-nums text-base-content/60">
                      {ordersByWorker[String(worker.id)] || 0} buyurtma
                    </span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="mt-4 rounded-field bg-base-200/60 p-4 text-xs text-base-content/50">
              Bu filialda xodim yo'q.
            </p>
          )}
        </section>

        {/* 4. Recent orders */}
        <section className="surface p-5">
          <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
            <FiFileText className="size-4 text-primary" />
            So'nggi buyurtmalar
          </h2>
          <p className="mt-1 text-xs text-base-content/45">Oxirgi 10 ta</p>

          {recent.length > 0 ? (
            <div className="mt-4 overflow-x-auto">
              <table className="table table-sm">
                <thead>
                  <tr className="text-[10px] uppercase tracking-wider text-base-content/45">
                    <th>№</th>
                    <th>Mijoz</th>
                    <th>Turi</th>
                    <th className="text-right">Summa</th>
                    <th>Holat</th>
                    <th>Vaqt</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((order) => {
                    const meta = getStatusMeta(order.status)
                    return (
                      <tr key={order.id} className="text-xs">
                        <td className="font-mono text-base-content/50">#{order.id}</td>
                        <td className="font-semibold">{order.customerName || '—'}</td>
                        <td>{order.type === 'dine-in' ? `Stol ${order.table ?? '—'}` : 'Olib ketish'}</td>
                        <td className="text-right font-bold tabular-nums">{formatSum(order.totalAmount)}</td>
                        <td>
                          <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${meta.className}`}>
                            {meta.label}
                          </span>
                        </td>
                        <td className="whitespace-nowrap text-base-content/55">{formatDateTime(order.orderedAt)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="mt-4 rounded-field bg-base-200/60 p-4 text-xs text-base-content/50">
              Bu filialda hali buyurtma yo'q.
            </p>
          )}
        </section>
      </div>

      {editOpen && (
        <BranchFormModal
          branch={branch}
          saving={busy}
          onClose={() => setEditOpen(false)}
          onSubmit={handleSave}
        />
      )}

      {deleteOpen && (
        <DeleteBranchDialog
          branch={branch}
          staffCount={staff.length}
          deleting={busy}
          onClose={() => setDeleteOpen(false)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  )
}
