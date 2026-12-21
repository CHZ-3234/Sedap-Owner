import { useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiCreditCard,
  FiDatabase,
  FiFileText,
  FiGlobe,
  FiLogOut,
  FiMail,
  FiMapPin,
  FiPhone,
  FiRefreshCw,
  FiServer,
  FiShield,
  FiTrendingUp,
  FiUserCheck,
  FiUsers,
} from 'react-icons/fi'
import PageHeader from '@/components/common/PageHeader'
import { selectUser } from '@/features/auth/authSlice'
import {
  fetchSales,
  selectOrders,
  selectSales,
} from '@/features/sales/salesSlice'
import {
  fetchDirectory,
  selectBranches,
  selectLiveWorkers,
  selectWorkersState,
} from '@/features/workers/workersSlice'
import useLogout from '@/hooks/useLogout'
import { buildTodayHighlights } from '@/utils/analytics'
import {
  formatDate,
  formatDateTime,
  formatSum,
  getInitials,
  roleLabels,
} from '@/utils/formatters'
import useRoles from '@/hooks/useRoles'

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 bg-base-100 p-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-base-200 text-base-content/45">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-base-content/35">
          {label}
        </p>
        <p className="mt-1 truncate text-sm font-bold">{value || '—'}</p>
      </div>
    </div>
  )
}

export default function ProfilePage() {
  const dispatch = useDispatch()
  const user = useSelector(selectUser)
  const orders = useSelector(selectOrders)
  const branches = useSelector(selectBranches)
  const workers = useSelector(selectLiveWorkers)
  const workersStatus = useSelector(selectWorkersState).status
  const { status, fetchedAt } = useSelector(selectSales)
  const handleLogout = useLogout()
  const { label: roleLabel, style: roleStyle } = useRoles()

  const today = useMemo(() => buildTodayHighlights(orders, {}), [orders])

  const loading = status === 'loading' || workersStatus === 'loading'

  const roleCounts = useMemo(
    () =>
      workers.reduce((counts, worker) => {
        counts[worker.role] = (counts[worker.role] || 0) + 1
        return counts
      }, {}),
    [workers],
  )

  const handleRefresh = async () => {
    const [salesResult, directoryResult] = await Promise.all([
      dispatch(fetchSales()),
      dispatch(fetchDirectory()),
    ])

    if (
      fetchSales.fulfilled.match(salesResult) &&
      fetchDirectory.fulfilled.match(directoryResult)
    ) {
      toast.success("Barcha ma'lumotlar yangilandi")
    } else {
      toast.error(
        salesResult.payload ||
          directoryResult.payload ||
          "Ma'lumotlarni yangilab bo'lmadi",
      )
    }
  }

  const metrics = [
    {
      label: 'Bugungi tushum',
      value: formatSum(today.revenue),
      icon: FiTrendingUp,
      tone: 'bg-primary/10 text-primary',
    },
    {
      label: 'Bugun kelgan mijozlar',
      value: `${today.customers} ta`,
      icon: FiUsers,
      tone: 'bg-success/10 text-success',
    },
    {
      label: 'Bugungi cheklar',
      value: `${today.orders} ta`,
      icon: FiFileText,
      tone: 'bg-info/10 text-info',
    },
    {
      label: "O'rtacha chek",
      value: formatSum(today.average),
      icon: FiCreditCard,
      tone: 'bg-warning/15 text-warning',
    },
  ]

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Hisob"
        title="Profil"
        subtitle="Owner ma'lumotlari, tarmoq qamrovi va bugungi boshqaruv ko'rsatkichlari."
      />

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="surface overflow-hidden">
          <div className="bg-gradient-to-r from-primary/15 via-primary/5 to-transparent p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="avatar avatar-placeholder">
                <div className="w-16 rounded-full bg-primary text-primary-content">
                  <span className="text-lg font-extrabold">
                    {getInitials(user?.fullName)}
                  </span>
                </div>
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-extrabold tracking-tight">
                    {user?.fullName}
                  </h2>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">
                    {roleLabels[user?.role] || 'Owner'}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-success">
                    <span className="size-1.5 rounded-full bg-success" />
                    Faol
                  </span>
                </div>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-base-content/50">
                  <FiGlobe className="size-3.5" />
                  Barcha filiallar va xodimlar boshqaruvi
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-px bg-base-300/60 sm:grid-cols-2">
            <InfoRow icon={FiMail} label="Email" value={user?.email} />
            <InfoRow icon={FiPhone} label="Telefon" value={user?.phone} />
            <InfoRow icon={FiMapPin} label="Qamrov" value="Barcha filiallar" />
            <InfoRow
              icon={FiBriefcase}
              label="Lavozim"
              value={roleLabels[user?.role] || 'Owner'}
            />
            <InfoRow
              icon={FiCalendar}
              label="Ishga qabul qilingan"
              value={formatDate(user?.createdAt)}
            />
            <InfoRow
              icon={FiShield}
              label="Hisob holati"
              value={user?.status === 'active' ? 'Faol' : 'Faolsizlantirilgan'}
            />
          </div>

          <div className="border-t border-base-300/60 p-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold">
                  Bugungi boshqaruv ko'rsatkichlari
                </h3>
                <p className="mt-1 text-xs text-base-content/45">
                  Barcha filiallar bo'yicha joriy kun
                </p>
              </div>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">
                Bugun
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              {metrics.map(({ label, value, icon: Icon, tone }) => (
                <div
                  key={label}
                  className="rounded-field border border-base-300/60 bg-base-200/40 p-3"
                >
                  <span
                    className={`grid size-8 place-items-center rounded-lg ${tone}`}
                  >
                    <Icon className="size-3.5" />
                  </span>
                  <p className="mt-2.5 text-[10px] font-bold text-base-content/40">
                    {label}
                  </p>
                  <p className="mt-0.5 truncate text-sm font-extrabold">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="space-y-5">
          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold">Tarmoq qamrovi</h3>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-success">
                <span className="size-1.5 animate-pulse rounded-full bg-success" />
                To'liq
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs font-semibold">
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiMapPin className="size-3.5" />
                  Filiallar
                </span>
                <span className="text-base-content">{branches.length} ta</span>
              </div>
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiUsers className="size-3.5" />
                  Xodimlar
                </span>
                <span className="text-base-content">{workers.length} ta</span>
              </div>
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiUserCheck className="size-3.5" />
                  Menejerlar
                </span>
                <span className="text-base-content">
                  {roleCounts.manager || 0} ta
                </span>
              </div>
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiCheckCircle className="size-3.5" />
                  Ma'lumot manbasi
                </span>
                <span className="text-base-content">API + demo tarix</span>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-base-300/60 pt-4">
              {branches.map((branch) => (
                <div
                  key={branch.id}
                  className="flex items-center justify-between gap-2 rounded-field bg-base-200/50 px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold">
                      {branch.name}
                    </p>
                    <p className="font-mono text-[10px] font-semibold text-base-content/40">
                      {branch.code}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-base-100 px-2 py-0.5 text-[10px] font-extrabold text-base-content/50">
                    {
                      workers.filter(
                        (worker) =>
                          String(worker.branchId) === String(branch.id),
                      ).length
                    }{' '}
                    xodim
                  </span>
                </div>
              ))}
            </div>

            <Link to="/branches" className="btn btn-sm mt-4 w-full border border-base-300 bg-base-100">
              <FiMapPin className="size-3.5" />
              Filiallarni ko'rish
            </Link>
          </section>

          <section className="surface p-5">
            <h3 className="text-sm font-extrabold">Tizim</h3>

            <div className="mt-4 space-y-2.5 text-xs font-semibold">
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiServer className="size-3.5" />
                  API manzili
                </span>
                <span className="max-w-[180px] truncate font-mono text-[10px] text-base-content/70">
                  {import.meta.env.VITE_API_URL || 'http://localhost:3001'}
                </span>
              </div>
              <div className="flex items-center justify-between text-base-content/50">
                <span className="inline-flex items-center gap-2">
                  <FiDatabase className="size-3.5" />
                  Panel versiyasi
                </span>
                <span className="font-mono text-base-content/70">v0.1.0</span>
              </div>
              <div className="flex items-center justify-between text-base-content/50">
                <span>Oxirgi yangilanish</span>
                <span className="tabular-nums text-base-content/70">
                  {fetchedAt ? formatDateTime(fetchedAt) : '—'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="btn btn-sm mt-4 w-full gap-2 border border-base-300 bg-base-100"
            >
              <FiRefreshCw
                className={`size-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              Ma'lumotlarni yangilash
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline btn-error btn-sm mt-2 w-full gap-2"
            >
              <FiLogOut className="size-4" />
              Tizimdan chiqish
            </button>
          </section>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {Object.entries(roleCounts).map(([role, count]) => (
          <span
            key={role}
            className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
              roleStyle(role)
            }`}
          >
            {roleLabel(role)}: {count}
          </span>
        ))}
      </div>
    </div>
  )
}
