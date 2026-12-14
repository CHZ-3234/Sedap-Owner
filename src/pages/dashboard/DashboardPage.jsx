import { useCallback, useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiAlertTriangle,
  FiArrowDown,
  FiCalendar,
  FiCreditCard,
  FiFileText,
  FiRefreshCw,
  FiTrendingUp,
  FiXCircle,
} from 'react-icons/fi'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import BranchFilter from '@/components/dashboard/BranchFilter'
import BranchRanking from '@/components/dashboard/BranchRanking'
import CashierBreakdown from '@/components/dashboard/CashierBreakdown'
import DiscountModal from '@/components/dashboard/DiscountModal'
import PeriodTabs from '@/components/dashboard/PeriodTabs'
import RevenueChart from '@/components/dashboard/RevenueChart'
import SlowProducts from '@/components/dashboard/SlowProducts'
import TopProducts from '@/components/dashboard/TopProducts'
import {
  fetchProducts,
  selectProducts,
  selectProductsState,
  updateProduct,
} from '@/features/products/productsSlice'
import { fetchSales, selectOrders, selectSales } from '@/features/sales/salesSlice'
import useSlowProductAlerts from '@/hooks/useSlowProductAlerts'
import {
  fetchDirectory,
  selectBranches,
  selectWorkers,
} from '@/features/workers/workersSlice'
import {
  CANCEL_ALERT_PERCENT,
  buildAnalytics,
  periodLabels,
  previousLabels,
} from '@/utils/analytics'
import { formatDate, formatSum } from '@/utils/formatters'

export default function DashboardPage() {
  const dispatch = useDispatch()
  const orders = useSelector(selectOrders)
  const branches = useSelector(selectBranches)
  const workers = useSelector(selectWorkers)
  const products = useSelector(selectProducts)
  const { savingId } = useSelector(selectProductsState)
  const { status, error } = useSelector(selectSales)

  const [period, setPeriod] = useState('day')
  const [branchValue, setBranchValue] = useState('all')
  const [discountProduct, setDiscountProduct] = useState(null)
  const [todayLabel] = useState(() => formatDate(new Date()))

  const branchId = branchValue === 'all' ? null : branchValue
  const loading = status === 'loading'

  const load = useCallback(() => {
    dispatch(fetchSales())
    dispatch(fetchDirectory())
    dispatch(fetchProducts())
  }, [dispatch])

  useEffect(() => {
    load()
  }, [load])

  const analytics = useMemo(
    () => buildAnalytics({ orders, branches, workers, period, branchId }),
    [orders, branches, workers, period, branchId],
  )
  const { slow: slowProducts, alerts } = useSlowProductAlerts()
  const location = useLocation()

  const scrollToSlow = () =>
    document.getElementById('slow-products')?.scrollIntoView({ behavior: 'smooth' })

  // Bell links to "/#slow-products": scroll there once the products are loaded.
  useEffect(() => {
    if (location.hash === '#slow-products' && products.length > 0) scrollToSlow()
  }, [location.key, location.hash, products.length])

  const { summary, changes } = analytics
  const cancelAlert = summary.cancelRate > CANCEL_ALERT_PERCENT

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
      danger: cancelAlert,
    },
    {
      label: "O'rtacha chek",
      value: formatSum(summary.average),
      hint: "Tushum ÷ to'langan buyurtmalar",
      icon: FiCreditCard,
      trend: changes.average,
    },
  ]

  const saveProduct = async (product, changes, message) => {
    const result = await dispatch(updateProduct({ id: product.id, changes }))
    if (updateProduct.fulfilled.match(result)) {
      toast.success(message)
      return true
    }
    toast.error(result.payload || "Saqlab bo'lmadi")
    return false
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Boshqaruv"
        title="Dashboard"
        subtitle="Tushum, buyurtmalar va bekor qilinganlar — tanlangan davr bo'yicha."
        actions={
          <>
            <span className="inline-flex items-center gap-2 rounded-full border border-base-300/70 bg-base-100 px-3 py-2 text-xs font-bold text-base-content/60">
              <FiCalendar className="size-3.5 text-primary" />
              {todayLabel}
            </span>
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="btn btn-sm gap-2 border border-base-300 bg-base-100"
            >
              <FiRefreshCw className={`size-3.5 ${loading ? 'animate-spin' : ''}`} />
              Yangilash
            </button>
          </>
        }
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-field border border-error/20 bg-error/10 px-4 py-3 text-xs font-semibold text-error"
        >
          <FiAlertTriangle className="mt-0.5 size-4 shrink-0" />
          {error}
        </div>
      )}

      {alerts.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-box border border-error/25 bg-error/5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="inline-flex items-start gap-2 text-sm font-bold text-error">
            <FiAlertTriangle className="mt-0.5 size-4 shrink-0" />
            <span>
              {alerts.length} ta mahsulot uzoq sotilmayapti:{' '}
              <span className="font-semibold text-base-content/70">
                {alerts.map((product) => product.name).join(', ')}
              </span>
            </span>
          </span>
          <button type="button" onClick={scrollToSlow} className="btn btn-error btn-sm w-fit gap-1.5">
            <FiArrowDown className="size-3.5" />
            Ko'rish
          </button>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <PeriodTabs value={period} onChange={setPeriod} />
          <span className="text-[11px] font-semibold text-base-content/40">
            {formatDate(analytics.range.from)} — hozirgacha
          </span>
        </div>
        <BranchFilter branches={branches} value={branchValue} onChange={setBranchValue} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} trendLabel={previousLabels[period]} />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.65fr_1fr]">
        <RevenueChart chart={analytics.chart} period={period} />
        <TopProducts rows={analytics.topProducts} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
        <BranchRanking rows={analytics.branches} />
        <CashierBreakdown rows={analytics.cashiers} branches={branches} />
      </div>

      <SlowProducts
        rows={slowProducts}
        savingId={savingId}
        onDiscount={setDiscountProduct}
        onRemoveDiscount={(product) =>
          saveProduct(
            product,
            { discount: 0, discountUntil: null },
            `${product.name}: chegirma olib tashlandi`,
          )
        }
        onToggleMenu={(product) =>
          saveProduct(
            product,
            { available: product.available === false },
            product.available === false
              ? `${product.name} menyuga qaytarildi`
              : `${product.name} menyudan olindi`,
          )
        }
      />

      {discountProduct && (
        <DiscountModal
          product={discountProduct}
          saving={savingId === discountProduct.id}
          onClose={() => setDiscountProduct(null)}
          onSave={async (changes) => {
            const ok = await saveProduct(
              discountProduct,
              changes,
              `${discountProduct.name}: ${changes.discount}% chegirma qo'yildi`,
            )
            if (ok) setDiscountProduct(null)
          }}
        />
      )}
    </div>
  )
}
