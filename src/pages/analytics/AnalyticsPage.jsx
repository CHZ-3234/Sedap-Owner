import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { FiAlertTriangle, FiClock, FiDollarSign, FiStar, FiXCircle } from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import BranchFilter from '@/components/dashboard/BranchFilter'
import PeriodTabs from '@/components/dashboard/PeriodTabs'
import {
  fetchCategories,
  fetchProducts,
  selectCategories,
  selectProducts,
} from '@/features/products/productsSlice'
import { fetchSales, selectOrders } from '@/features/sales/salesSlice'
import {
  fetchSettings,
  selectSettings,
  selectSettingsSaving,
  updateSettings,
} from '@/features/settings/settingsSlice'
import { fetchDirectory, selectBranches, selectWorkers } from '@/features/workers/workersSlice'
import { getPeriodRange, periodLabels } from '@/utils/analytics'
import { buildKitchenStats } from '@/utils/kitchen'
import { formatSum } from '@/utils/formatters'

function RulesCard({ settings }) {
  const dispatch = useDispatch()
  const saving = useSelector(selectSettingsSaving)
  const [form, setForm] = useState({
    baseDeadlineMin: String(settings.baseDeadlineMin),
    extraPerOrderMin: String(settings.extraPerOrderMin),
    penaltyPercent: String(settings.penaltyPercent),
    fixedSharePercent: String(settings.fixedSharePercent),
    cookDailyNorm: String(settings.cookDailyNorm),
    cashierDailyNorm: String(settings.cashierDailyNorm),
    branchDailyNorm: String(settings.branchDailyNorm),
  })

  const values = {
    baseDeadlineMin: Number(form.baseDeadlineMin),
    extraPerOrderMin: Number(form.extraPerOrderMin),
    penaltyPercent: Number(form.penaltyPercent),
    fixedSharePercent: Number(form.fixedSharePercent),
    cookDailyNorm: Number(form.cookDailyNorm),
    cashierDailyNorm: Number(form.cashierDailyNorm),
    branchDailyNorm: Number(form.branchDailyNorm),
  }
  const valid =
    values.baseDeadlineMin >= 1 &&
    values.baseDeadlineMin <= 120 &&
    values.extraPerOrderMin >= 0 &&
    values.extraPerOrderMin <= 30 &&
    values.penaltyPercent >= 0 &&
    values.penaltyPercent <= 20 &&
    values.fixedSharePercent >= 0 &&
    values.fixedSharePercent <= 100 &&
    values.cookDailyNorm > 0 &&
    values.cashierDailyNorm > 0 &&
    values.branchDailyNorm > 0

  const submit = async (event) => {
    event.preventDefault()
    if (!valid) return
    const result = await dispatch(updateSettings(values))
    if (updateSettings.fulfilled.match(result)) toast.success('Qoidalar saqlandi')
    else toast.error(result.payload || "Saqlab bo'lmadi")
  }

  const fields = [
    { key: 'baseDeadlineMin', label: 'Asosiy muddat (daqiqa)', hint: '1–120' },
    { key: 'extraPerOrderMin', label: "Navbatdagi har buyurtma uchun (daqiqa)", hint: '0–30' },
    { key: 'penaltyPercent', label: "Jarima (oylikdan, %)", hint: 'Har kechikkan buyurtma uchun, 0–20' },
  ]
  const payFields = [
    { key: 'fixedSharePercent', label: "Doimiy qism (oylikdan, %)", hint: 'Qolgani ish natijasiga bog\'liq, 0–100' },
    { key: 'cookDailyNorm', label: 'Oshpaz normasi (buyurtma/kun)', hint: 'Ishlagan kuniga' },
    { key: 'cashierDailyNorm', label: 'Kassir normasi (buyurtma/kun)', hint: 'Ishlagan kuniga' },
    { key: 'branchDailyNorm', label: 'Filial normasi (buyurtma/kun)', hint: 'Menejer, ofitsiant, farrosh uchun' },
  ]
  const renderField = (field) => (
    <label key={field.key} className="block">
      <span className="field-label">{field.label}</span>
      <input
        type="number"
        step="any"
        value={form[field.key]}
        onChange={(event) => setForm((prev) => ({ ...prev, [field.key]: event.target.value }))}
        className="input input-sm w-full border-base-300 bg-base-100 text-sm font-bold"
      />
      <span className="mt-1 block text-[10px] text-base-content/40">{field.hint}</span>
    </label>
  )

  return (
    <form onSubmit={submit} className="surface p-5">
      <h2 className="text-sm font-extrabold">Kechikish va jarima qoidalari</h2>
      <p className="mt-1 text-xs text-base-content/50">
        Muddat = asosiy muddat + oshpaz navbatidagi buyurtmalar soni × qo'shimcha daqiqa. O'zgarish yangi buyurtmalarga
        amal qiladi; jarima hisobi darhol yangilanadi.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">{fields.map(renderField)}</div>

      <h2 className="mt-6 text-sm font-extrabold">Oylik hisobi qoidalari</h2>
      <p className="mt-1 text-xs text-base-content/50">
        Oylik = oklad × davomat × (doimiy qism + ish qismi × natija). Natija = bajarilgan ish / norma (ko'pi bilan 100%).
        Oshpaz: tayyorlagan buyurtmalari, kassir: qabul qilganlari, boshqalar: filial buyurtmalari.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{payFields.map(renderField)}</div>
      <button type="submit" disabled={!valid || saving} className="btn btn-primary btn-sm mt-4">
        {saving ? 'Saqlanmoqda...' : 'Saqlash'}
      </button>
    </form>
  )
}

export default function AnalyticsPage() {
  const dispatch = useDispatch()
  const orders = useSelector(selectOrders)
  const workers = useSelector(selectWorkers)
  const branches = useSelector(selectBranches)
  const products = useSelector(selectProducts)
  const categories = useSelector(selectCategories)
  const settings = useSelector(selectSettings)

  const [period, setPeriod] = useState('month')
  const [branchValue, setBranchValue] = useState('all')

  useEffect(() => {
    dispatch(fetchSales())
    dispatch(fetchDirectory())
    dispatch(fetchProducts())
    dispatch(fetchCategories())
    dispatch(fetchSettings())
  }, [dispatch])

  const data = useMemo(
    () =>
      buildKitchenStats({
        orders,
        workers,
        products,
        categories,
        settings,
        range: getPeriodRange(period),
        branchId: branchValue === 'all' ? null : branchValue,
      }),
    [orders, workers, products, categories, settings, period, branchValue],
  )

  const { summary, cooks, hours, categories: categoryRows } = data
  const maxHour = Math.max(1, ...hours.map((row) => row.orders))
  const maxCategory = Math.max(1, ...categoryRows.map((row) => row.revenue))
  const branchName = (id) => branches.find((b) => String(b.id) === String(id))?.name || '—'

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Boshqaruv"
        title="Analitika"
        subtitle="Oshxona tezligi, kechikishlar, oshpazlar natijasi va jarimalar — tanlangan davr bo'yicha."
        actions={
          <>
            <PeriodTabs value={period} onChange={setPeriod} />
            <BranchFilter branches={branches} value={branchValue} onChange={setBranchValue} />
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard
          label="Kechikishlar"
          value={`${summary.late} ta · ${summary.lateRate.toFixed(0)}%`}
          hint={`${periodLabels[period]} · ${summary.timed} ta buyurtmadan`}
          icon={FiAlertTriangle}
          danger={summary.lateRate > 20}
        />
        <StatCard
          label="O'rtacha tayyorlash"
          value={summary.avgMinutes == null ? '—' : `${Math.round(summary.avgMinutes)} daq`}
          hint="Buyurtma olingandan tayyorgacha"
          icon={FiClock}
        />
        <StatCard
          label="Oshxona bahosi"
          value={summary.avgRating == null ? '—' : `${summary.avgRating.toFixed(1)} / 10`}
          hint="Ta'm bahosi (Cooker paneli)"
          icon={FiStar}
        />
        <StatCard
          label="Jarimalar"
          value={formatSum(summary.penalty)}
          hint="Oshpazlar oyligidan ushlanadi"
          icon={FiDollarSign}
        />
        <StatCard
          label="Bekor qilinganlar"
          value={`${summary.cancelled} ta`}
          hint={`Yo'qotilgan: ${formatSum(summary.cancelledAmount)}`}
          icon={FiXCircle}
        />
      </div>

      <section className="surface overflow-hidden">
        <div className="border-b border-base-300/60 p-4">
          <h2 className="text-sm font-extrabold">Oshpazlar natijasi</h2>
          <p className="mt-0.5 text-xs text-base-content/50">
            Eng ko'p kechikkan yuqorida. Jarima = kechikkan buyurtmalar × {settings.penaltyPercent}% × oylik.
          </p>
        </div>
        {cooks.length === 0 ? (
          <EmptyState
            className="border-0 shadow-none"
            title="Ma'lumot yo'q"
            description="Bu davrda oshpazlarga tushgan buyurtma yo'q."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                  <th>Oshpaz</th>
                  <th>Filial</th>
                  <th className="text-right">Buyurtma</th>
                  <th className="text-right">Kechikkan</th>
                  <th className="text-right">O'rtacha vaqt</th>
                  <th className="text-right">Baho</th>
                  <th className="text-right">Jarima</th>
                </tr>
              </thead>
              <tbody>
                {cooks.map((row) => (
                  <tr key={row.worker.id}>
                    <td className="text-xs font-bold">{row.worker.fullName}</td>
                    <td className="text-xs">{branchName(row.worker.branchId)}</td>
                    <td className="text-right text-xs font-semibold">{row.orders}</td>
                    <td
                      className={`text-right text-xs font-extrabold ${
                        row.lateRate > 20 ? 'text-error' : ''
                      }`}
                    >
                      {row.late} <span className="font-medium text-base-content/40">({row.lateRate.toFixed(0)}%)</span>
                    </td>
                    <td className="text-right text-xs">
                      {row.avgMinutes == null ? '—' : `${Math.round(row.avgMinutes)} daq`}
                    </td>
                    <td className="text-right text-xs">
                      {row.avgRating == null ? '—' : row.avgRating.toFixed(1)}
                    </td>
                    <td className={`whitespace-nowrap text-right text-xs font-bold ${row.penalty > 0 ? 'text-error' : ''}`}>
                      {row.penalty > 0 ? formatSum(row.penalty) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="surface p-5">
          <h2 className="text-sm font-extrabold">Soatlar bo'yicha yuk</h2>
          <p className="mt-0.5 text-xs text-base-content/50">Ustun — buyurtmalar, qizil qismi — kechikkanlar</p>
          <div className="mt-5 flex h-44 items-end gap-1.5">
            {hours.map((row) => (
              <div key={row.hour} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${row.hour}:00 — ${row.orders} ta, kechikkan ${row.late}`}>
                <span className="text-[10px] font-bold text-base-content/45">{row.orders || ''}</span>
                <div
                  className="relative flex w-full flex-col justify-end overflow-hidden rounded-t-md bg-primary/75"
                  style={{ height: `${Math.max(row.orders ? 4 : 0, (row.orders / maxHour) * 100)}%` }}
                >
                  <div className="bg-error" style={{ height: `${row.orders ? (row.late / row.orders) * 100 : 0}%` }} />
                </div>
                <span className="text-[10px] font-semibold text-base-content/40">{row.hour}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="surface p-5">
          <h2 className="text-sm font-extrabold">Kategoriya bo'yicha tushum</h2>
          <p className="mt-0.5 text-xs text-base-content/50">Faqat to'langan buyurtmalar</p>
          {categoryRows.length === 0 ? (
            <p className="mt-5 text-sm text-base-content/50">Bu davrda sotuv yo'q.</p>
          ) : (
            <ul className="mt-4 space-y-3.5">
              {categoryRows.map((row) => (
                <li key={row.id}>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-bold">{row.name}</span>
                    <span className="font-semibold text-base-content/60">
                      {formatSum(row.revenue)} · {row.qty} dona
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-base-200">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(row.revenue / maxCategory) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <RulesCard key={`${settings.baseDeadlineMin}-${settings.extraPerOrderMin}-${settings.penaltyPercent}-${settings.fixedSharePercent}-${settings.cookDailyNorm}-${settings.cashierDailyNorm}-${settings.branchDailyNorm}`} settings={settings} />
    </div>
  )
}
