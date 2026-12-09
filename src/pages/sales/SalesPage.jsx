import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  FiAlertTriangle,
  FiCalendar,
  FiCreditCard,
  FiFileText,
  FiRefreshCw,
  FiTrendingUp,
  FiUserPlus,
  FiUsers,
} from 'react-icons/fi'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import BranchBreakdown from '@/components/sales/BranchBreakdown'
import BranchFilter from '@/components/sales/BranchFilter'
import PeriodTabs from '@/components/sales/PeriodTabs'
import RecentOrders from '@/components/sales/RecentOrders'
import RevenueChart from '@/components/sales/RevenueChart'
import SalesHero from '@/components/sales/SalesHero'
import TopProducts from '@/components/sales/TopProducts'
import { selectUser } from '@/features/auth/authSlice'
import {
  fetchSales,
  selectOrders,
  selectSales,
} from '@/features/sales/salesSlice'
import { selectBranches } from '@/features/workers/workersSlice'
import { buildAnalytics, periodLabels } from '@/utils/analytics'
import { formatSum } from '@/utils/formatters'

const today = new Date().toLocaleDateString('uz-UZ', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

export default function SalesPage() {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const orders = useSelector(selectOrders)
  const branches = useSelector(selectBranches)
  const { status, error, fetchedAt } = useSelector(selectSales)

  const [period, setPeriod] = useState('today')
  const [branchValue, setBranchValue] = useState('all')

  const branchId = branchValue === 'all' ? null : branchValue
  const loading = status === 'loading'

  const load = useCallback(() => {
    dispatch(fetchSales())
  }, [dispatch])

  useEffect(() => {
    load()
  }, [load])

  const analytics = useMemo(
    () => buildAnalytics({ orders, branches, period, branchId }),
    [orders, branches, period, branchId],
  )

  const { summary, changes, chart, today: todayStats } = analytics

  const stats = [
    {
      label: 'Tushum',
      value: formatSum(summary.revenue),
      hint: `${periodLabels[period]} · to'langan cheklar`,
      icon: FiTrendingUp,
      tone: 'bg-primary/10 text-primary',
      trend: changes.revenue,
    },
    {
      label: 'Buyurtmalar',
      value: `${summary.orders} ta`,
      hint: `${periodLabels[period]} bo'yicha`,
      icon: FiFileText,
      tone: 'bg-info/10 text-info',
      trend: changes.orders,
    },
    {
      label: 'Mijozlar soni',
      value: `${summary.customers} ta`,
      hint: 'Noyob mijozlar soni',
      icon: FiUsers,
      tone: 'bg-success/10 text-success',
      trend: changes.customers,
    },
    {
      label: "O'rtacha chek",
      value: formatSum(summary.average),
      hint: 'Bir chek uchun tushum',
      icon: FiCreditCard,
      tone: 'bg-warning/15 text-warning',
      trend: changes.average,
    },
  ]

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Analitika"
        title="Sotuvlar"
        subtitle="Barcha filiallar bo'yicha tushum, mijozlar oqimi va buyurtmalar monitoringi."
        actions={
          <>
            <span className="inline-flex items-center gap-2 rounded-full border border-base-300/70 bg-base-100 px-3 py-2 text-xs font-bold text-base-content/60">
              <FiCalendar className="size-3.5 text-primary" />
              {today}
            </span>
            <Link to="/workers" className="btn btn-primary btn-sm gap-2">
              <FiUserPlus className="size-3.5" />
              Xodim qo'shish
            </Link>
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="btn btn-sm gap-2 border border-base-300 bg-base-100"
            >
              <FiRefreshCw
                className={`size-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              Yangilash
            </button>
          </>
        }
      />

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-field border border-error/20 bg-error/10 px-4 py-3 text-xs font-semibold text-error sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="inline-flex items-start gap-2">
            <FiAlertTriangle className="mt-0.5 size-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={load}
            className="btn btn-error btn-xs w-fit gap-1.5"
          >
            <FiRefreshCw className="size-3" />
            Qayta urinish
          </button>
        </div>
      )}

      <SalesHero today={todayStats} />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <PeriodTabs value={period} onChange={setPeriod} />
          <span className="text-[11px] font-semibold text-base-content/40">
            {period === 'today'
              ? 'Bugungi ko‘rsatkichlar'
              : `Oxirgi ${period === 'week' ? 7 : 30} kun`}
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-bold text-primary">
            <FiUsers className="size-3.5" />
            {summary.customers} mijoz · {summary.orders} chek
          </span>

          {summary.rating ? (
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-success/10 px-3 py-1.5 text-[11px] font-bold text-success">
              O'rtacha ta'm {summary.rating.toFixed(1)}/10
            </span>
          ) : null}

          <BranchFilter
            branches={branches}
            value={branchValue}
            onChange={setBranchValue}
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ trend, ...stat }) => (
          <StatCard
            key={stat.label}
            {...stat}
            trend={trend}
            trendLabel="oldingi davrga"
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <RevenueChart chart={chart} period={period} fetchedAt={fetchedAt} />
        <TopProducts rows={analytics.topProducts} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[0.85fr_1.55fr]">
        <BranchBreakdown rows={analytics.branches} />
        <RecentOrders orders={analytics.recent} branches={branches} />
      </div>

      {user?.role === 'owner' && (
        <p className="text-center text-[10px] font-semibold text-base-content/35">
          Owner sifatida barcha filiallar sotuvini ko'ryapsiz · Filial filtri
          orqali bittasini tanlashingiz mumkin
        </p>
      )}
    </div>
  )
}
