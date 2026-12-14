import { FiBarChart2 } from 'react-icons/fi'
import { formatCompactSum, formatSum } from '@/utils/formatters'

const titles = {
  day: 'Bugungi tushum · soatlar',
  week: 'Shu hafta · kunlar',
  month: 'Shu oy · kunlar',
  year: 'Shu yil · oylar',
}

export default function RevenueChart({ chart, period }) {
  const cancelled = chart.buckets.reduce((sum, bucket) => sum + bucket.cancelled, 0)

  return (
    <section className="surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
            <FiBarChart2 className="size-4 text-primary" />
            {titles[period]}
          </h2>
          <p className="mt-1 text-xs text-base-content/45">
            Faqat to'langan buyurtmalar · ustun ustiga olib boring
          </p>
        </div>

        <div className="text-right">
          <p className="text-lg font-extrabold tracking-tight">
            {formatSum(chart.total)}
          </p>
          <p className="text-[10px] font-semibold text-base-content/40">
            {cancelled} ta bekor qilingan
          </p>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <div className="flex w-10 shrink-0 flex-col justify-between pb-5 text-right text-[9px] font-bold tabular-nums text-base-content/30">
          <span>{formatCompactSum(chart.max)}</span>
          <span>{formatCompactSum(chart.max / 2)}</span>
          <span>0</span>
        </div>

        <div className="relative min-w-0 flex-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-5 top-1 flex flex-col justify-between"
          >
            <span className="border-t border-dashed border-base-300/70" />
            <span className="border-t border-dashed border-base-300/70" />
            <span className="border-t border-dashed border-base-300/70" />
          </div>

          <div className="flex h-44 items-end gap-[3px] sm:gap-1.5">
            {chart.buckets.map((bucket) => (
              <div
                key={bucket.key}
                className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
              >
                <div
                  className={`animate-bar w-full rounded-t-md transition-colors ${
                    bucket.value > 0
                      ? 'bg-primary/75 group-hover:bg-primary'
                      : bucket.future
                        ? 'bg-transparent'
                        : 'bg-base-300/70'
                  }`}
                  style={{ height: bucket.value > 0 ? `${bucket.percent}%` : '3px' }}
                />

                {!bucket.future && (
                  <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-neutral px-2 py-1 text-center text-[10px] font-bold text-neutral-content shadow-lg group-hover:block">
                    <p className="text-neutral-content/60">{bucket.fullLabel}</p>
                    <p>{formatSum(bucket.value)}</p>
                    {bucket.cancelled > 0 && (
                      <p className="text-error">{bucket.cancelled} ta bekor</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-2 flex gap-[3px] sm:gap-1.5">
            {chart.buckets.map((bucket) => (
              <span
                key={bucket.key}
                className="min-w-0 flex-1 text-center text-[9px] font-bold tabular-nums text-base-content/35"
              >
                {bucket.showLabel ? bucket.label : ''}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
