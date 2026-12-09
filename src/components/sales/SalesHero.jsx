import {
  FiAward,
  FiClock,
  FiCreditCard,
  FiTrendingUp,
  FiUsers,
} from 'react-icons/fi'
import {
  formatCompactSum,
  formatPercent,
  formatSum,
} from '@/utils/formatters'

const todayLabel = new Date().toLocaleDateString('uz-UZ', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

const miniStats = [
  {
    key: 'customers',
    label: 'Bugun kelgan mijozlar',
    icon: FiUsers,
    tone: 'bg-secondary/10 text-secondary',
  },
  {
    key: 'average',
    label: "Bugungi o'rtacha chek",
    icon: FiCreditCard,
    tone: 'bg-primary/10 text-primary',
  },
  {
    key: 'peak',
    label: 'Eng faol soat',
    icon: FiClock,
    tone: 'bg-warning/15 text-warning',
  },
  {
    key: 'rating',
    label: "O'rtacha ta'm",
    icon: FiAward,
    tone: 'bg-success/10 text-success',
  },
]

export default function SalesHero({ today }) {
  const values = {
    customers: `${today.customers} ta`,
    average: `${formatCompactSum(today.average)} so'm`,
    peak: today.peakHour != null ? `${String(today.peakHour).padStart(2, '0')}:00` : '—',
    rating: today.rating ? `${today.rating.toFixed(1)}/10` : '—',
  }

  return (
    <section className="surface overflow-hidden">
      <div className="grid lg:grid-cols-[1.35fr_1fr]">
        <div className="relative overflow-hidden bg-gradient-to-br from-primary via-primary to-indigo-950 p-5 text-primary-content sm:p-6">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-20 size-56 rounded-full bg-secondary/25 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 left-14 size-48 rounded-full bg-white/10 blur-2xl"
          />

          <div className="relative flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em]">
              <FiTrendingUp className="size-3.5" />
              Bugungi tushum
            </span>
            <span className="text-[10px] font-bold text-white/50">
              {todayLabel}
            </span>
          </div>

          <p className="relative mt-4 text-3xl font-extrabold tracking-tight tabular-nums sm:text-4xl">
            {formatSum(today.revenue)}
          </p>

          <div className="relative mt-2.5 flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-1">
              {today.revenueChange != null
                ? `${formatPercent(today.revenueChange)} kechagiga nisbatan`
                : 'Kechagi ma’lumot yo‘q'}
            </span>
            <span className="text-white/55">
              {today.orders} ta to'langan chek
            </span>
          </div>

          <div className="relative mt-5 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                Mijozlar
              </p>
              <p className="mt-1 text-sm font-extrabold">
                {today.customers} ta
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                O'rtacha chek
              </p>
              <p className="mt-1 text-sm font-extrabold">
                {formatSum(today.average)}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/45">
                Faol buyurtmalar
              </p>
              <p className="mt-1 text-sm font-extrabold">
                {Math.max(0, today.allOrders - today.orders)} ta
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-px bg-base-300/60">
          {miniStats.map(({ key, label, icon: Icon, tone }) => (
            <div key={key} className="flex flex-col justify-between bg-base-100 p-4">
              <span
                className={`grid size-9 place-items-center rounded-xl ${tone}`}
              >
                <Icon className="size-4" />
              </span>
              <div className="mt-4">
                <p className="text-[10px] font-bold leading-tight text-base-content/40">
                  {label}
                </p>
                <p className="mt-1 text-lg font-extrabold tracking-tight">
                  {values[key]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
