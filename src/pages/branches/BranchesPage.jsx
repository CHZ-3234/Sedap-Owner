import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowUpRight,
  FiBriefcase,
  FiCalendar,
  FiCreditCard,
  FiMapPin,
  FiPhone,
  FiPlus,
  FiRefreshCw,
  FiTrendingUp,
  FiUser,
  FiUsers,
} from 'react-icons/fi'
import BranchFormModal from '@/components/branches/BranchFormModal'
import PageHeader from '@/components/common/PageHeader'
import {
  fetchSales,
  selectOrders,
  selectSales,
} from '@/features/sales/salesSlice'
import {
  createBranch,
  fetchDirectory,
  selectBranches,
  selectLiveWorkers,
  selectWorkersState,
} from '@/features/workers/workersSlice'
import { buildAnalytics, buildTodayHighlights } from '@/utils/analytics'
import {
  formatCompactSum,
  formatDate,
  formatSum,
  getInitials,
} from '@/utils/formatters'
import useRoles from '@/hooks/useRoles'

export default function BranchesPage() {
  const dispatch = useDispatch()
  const branches = useSelector(selectBranches)
  const workers = useSelector(selectLiveWorkers)
  const workersStatus = useSelector(selectWorkersState).status
  const orders = useSelector(selectOrders)
  const { status, error } = useSelector(selectSales)

  const loading = status === 'loading'
  const [formOpen, setFormOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const { label: roleLabel } = useRoles()

  const handleCreate = async (payload) => {
    setCreating(true)
    try {
      const branch = await dispatch(createBranch(payload)).unwrap()
      toast.success(`${branch.name} qo'shildi`)
      setFormOpen(false)
    } catch (message) {
      toast.error(message)
    } finally {
      setCreating(false)
    }
  }

  useEffect(() => {
    if (workersStatus === 'idle') dispatch(fetchDirectory())
    dispatch(fetchSales())
  }, [dispatch, workersStatus])

  const allBranches = branches
  const branchIds = allBranches.map((branch) => String(branch.id))

  const rows = useMemo(
    () =>
      allBranches.map((branch) => {
        const branchId = branch.id
        const staff = workers.filter(
          (worker) => String(worker.branchId) === String(branchId),
        )
        const manager = staff.find((worker) => worker.role === 'manager')
        const today = buildTodayHighlights(orders, { branchId })
        const week = buildAnalytics({
          orders,
          branches: allBranches,
          period: 'week',
          branchId,
        })

        return {
          branch,
          staff,
          manager,
          today,
          week,
        }
      }),
    [allBranches, workers, orders],
  )

  const totals = useMemo(() => {
    const todayRevenue = rows.reduce((sum, row) => sum + row.today.revenue, 0)
    const todayCustomers = rows.reduce(
      (sum, row) => sum + row.today.customers,
      0,
    )
    const weekRevenue = rows.reduce(
      (sum, row) => sum + row.week.summary.revenue,
      0,
    )
    return { todayRevenue, todayCustomers, weekRevenue }
  }, [rows])

  const stats = [
    {
      label: 'Filiallar',
      value: `${allBranches.length} ta`,
      hint: `${allBranches.filter((b) => b.status === 'active').length} ta faol`,
      icon: FiMapPin,
      tone: 'bg-primary/10 text-primary',
    },
    {
      label: 'Xodimlar',
      value: `${workers.length} ta`,
      hint: `${branchIds.length} filialga biriktirilgan`,
      icon: FiUsers,
      tone: 'bg-info/10 text-info',
    },
    {
      label: 'Bugungi tushum',
      value: formatSum(totals.todayRevenue),
      hint: `${totals.todayCustomers} mijoz · barcha filiallar`,
      icon: FiTrendingUp,
      tone: 'bg-success/10 text-success',
    },
    {
      label: 'Haftalik tushum',
      value: formatSum(totals.weekRevenue),
      hint: 'Shu hafta (dushanbadan)',
      icon: FiCreditCard,
      tone: 'bg-warning/15 text-warning',
    },
  ]

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Tarmoq"
        title="Filiallar"
        subtitle="Barcha filiallar holati, jamoasi va sotuv ko'rsatkichlari."
        actions={
          <>
            <button
              type="button"
              onClick={() => dispatch(fetchSales())}
              disabled={loading}
              className="btn btn-sm gap-2 border border-base-300 bg-base-100"
            >
              <FiRefreshCw
                className={`size-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              Yangilash
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="btn btn-primary btn-sm gap-2"
            >
              <FiPlus className="size-3.5" />
              Yangi filial
            </button>
          </>
        }
      />

      {error && (
        <div
          role="alert"
          className="rounded-field border border-error/20 bg-error/10 px-4 py-3 text-xs font-semibold text-error"
        >
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, tone }) => (
          <div key={label} className="surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-base-content/45">
                  {label}
                </p>
                <p className="mt-2 truncate text-xl font-extrabold tracking-tight">
                  {value}
                </p>
                <p className="mt-1 text-[11px] font-medium text-base-content/40">
                  {hint}
                </p>
              </div>
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}
              >
                <Icon className="size-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {rows.map(({ branch, staff, manager, today, week }) => {
          const share = totals.todayRevenue
            ? Math.round((today.revenue / totals.todayRevenue) * 100)
            : 0

          return (
            <section key={branch.id} className="surface overflow-hidden">
              <div className="relative overflow-hidden bg-gradient-to-br from-primary/15 via-primary/5 to-accent/10 p-5">
                <div
                  aria-hidden="true"
                  className="absolute -right-8 -top-8 size-28 rounded-full bg-primary/10"
                />
                <div className="relative flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-primary-content shadow-sm">
                      <FiMapPin className="size-5" />
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold tracking-tight">
                        <Link
                          to={`/branches/${branch.id}`}
                          className="hover:text-primary"
                        >
                          {branch.name}
                        </Link>
                      </h2>
                      <p className="mt-0.5 inline-flex items-center gap-1.5 text-[11px] font-semibold text-base-content/50">
                        <span className="rounded bg-base-100/80 px-1.5 py-0.5 font-mono text-[10px]">
                          {branch.code}
                        </span>
                        {branch.status === 'active' ? 'Faol' : 'Faolsiz'}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-base-100/80 px-2.5 py-1 text-[10px] font-extrabold text-primary">
                    <span className="size-1.5 rounded-full bg-success" />
                    {share}% ulush
                  </span>
                </div>
              </div>

              <div className="grid gap-px bg-base-300/60 sm:grid-cols-3">
                <div className="bg-base-100 p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-base-content/35">
                    Bugungi tushum
                  </p>
                  <p className="mt-1.5 text-sm font-extrabold tabular-nums">
                    {formatSum(today.revenue)}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold text-base-content/40">
                    {today.orders} chek · {today.customers} mijoz
                  </p>
                </div>

                <div className="bg-base-100 p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-base-content/35">
                    Haftalik
                  </p>
                  <p className="mt-1.5 text-sm font-extrabold tabular-nums">
                    {formatSum(week.summary.revenue)}
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold text-base-content/40">
                    {week.summary.paidOrders} chek
                  </p>
                </div>

                <div className="bg-base-100 p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-base-content/35">
                    O'rtacha chek
                  </p>
                  <p className="mt-1.5 text-sm font-extrabold tabular-nums">
                    {formatCompactSum(today.average)} so'm
                  </p>
                  <p className="mt-0.5 text-[10px] font-semibold text-base-content/40">
                    {week.summary.customers} mijoz
                  </p>
                </div>
              </div>

              <div className="space-y-3 p-5">
                <div className="flex items-start gap-2.5 text-xs">
                  <FiMapPin className="mt-0.5 size-3.5 shrink-0 text-base-content/35" />
                  <span className="font-semibold text-base-content/60">
                    {branch.address || "Manzil ko'rsatilmagan"}
                  </span>
                </div>

                <div className="grid gap-2 sm:grid-cols-2">
                  <div className="flex items-center gap-2.5 rounded-field bg-base-200/50 px-3 py-2.5 text-xs">
                    <FiPhone className="size-3.5 shrink-0 text-base-content/35" />
                    <span className="truncate font-semibold text-base-content/60">
                      {branch.phone || '—'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-field bg-base-200/50 px-3 py-2.5 text-xs">
                    <FiCalendar className="size-3.5 shrink-0 text-base-content/35" />
                    <span className="font-semibold text-base-content/60">
                      Ochilgan:{' '}
                      {formatDate(branch.openedAt || branch.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 rounded-field border border-base-300/70 p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="grid size-8 place-items-center rounded-lg bg-info/10 text-info">
                      <FiBriefcase className="size-3.5" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold text-base-content/40">
                        Filial menejeri
                      </p>
                      <p className="text-xs font-extrabold">
                        {manager?.fullName || 'Tayinlanmagan'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center -space-x-2">
                    {staff.slice(0, 4).map((worker) => (
                      <div
                        key={worker.id}
                        title={`${worker.fullName} · ${roleLabel(worker.role)}`}
                        className="avatar avatar-placeholder border-2 border-base-100"
                      >
                        <div className="w-7 rounded-full bg-base-200 text-base-content/55">
                          <span className="text-[9px] font-extrabold">
                            {getInitials(worker.fullName)}
                          </span>
                        </div>
                      </div>
                    ))}
                    {staff.length > 4 && (
                      <span className="grid size-7 place-items-center rounded-full border-2 border-base-100 bg-primary text-[9px] font-extrabold text-primary-content">
                        +{staff.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <p className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-base-content/40">
                    <FiUsers className="size-3" />
                    {staff.length} xodim
                  </p>
                  <Link
                    to={`/branches/${branch.id}`}
                    className="btn btn-primary btn-xs gap-1"
                  >
                    Batafsil
                    <FiArrowUpRight className="size-3" />
                  </Link>
                </div>
              </div>
            </section>
          )
        })}
      </div>

      {rows.length === 0 && (
        <div className="surface p-10 text-center text-sm text-base-content/50">
          Filial ma'lumotlari topilmadi.
        </div>
      )}

      <div className="surface flex flex-col gap-2 p-4 text-[11px] font-semibold text-base-content/45 sm:flex-row sm:items-center sm:justify-between">
        <span className="inline-flex items-center gap-2">
          <FiUser className="size-3.5" />
          Owner barcha filiallar ma'lumotlarini ko'rish huquqiga ega
        </span>
        <span className="inline-flex items-center gap-2">
          Tushum faqat to'langan cheklar bo'yicha hisoblanadi
        </span>
      </div>
      {formOpen && (
        <BranchFormModal
          saving={creating}
          onClose={() => setFormOpen(false)}
          onSubmit={handleCreate}
        />
      )}
    </div>
  )
}
