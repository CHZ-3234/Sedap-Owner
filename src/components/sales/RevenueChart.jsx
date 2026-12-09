import { FiBarChart2 } from 'react-icons/fi'
import {
  formatCompactSum,
  formatSum,
  formatTime,
} from '@/utils/formatters'
import { periodLabels } from '@/utils/analytics'

const titles = {
  today: 'Bugungi soatlik tushum',
  week: 'Kunlik tushum · 7 kun',
  month: 'Kunlik tushum · 30 kun',
}

export default function RevenueChart({ chart, period, fetchedAt }) {
  return (
    <section className="surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
            <FiBarChart2 className="size-4 text-primary" />
            {titles[period]}
          </h2>
          <p className="mt-1 text-xs text-base-content/45">
            {period === 'today'
              ? "To'langan cheklar bo'yicha soatlik taqsimot"
              : `${periodLabels[period]} uchun to'langan cheklar`}
          </p>
        </div>

        <div className="text-right">
          <p className="text-lg font-extrabold tracking-tight">
            {formatSum(chart.total)}
          </p>
          <p className="text-[10px] font-semibold text-base-content/40">
            {fetchedAt
              ? `Yangilandi: ${formatTime(fetchedAt)}`
              : 'Demo tarix + bugungi API'}
          </p>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <div className="flex w-10 shrink-0 flex-col justify-between py-0.5 text-right text-[9px] font-bold tabular-nums text-base-content/30">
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
                title={`${bucket.fullLabel}: ${formatSum(bucket.value)}`}
              >
                <div
                  className={`animate-bar w-full rounded-t-md transition-colors ${
                    bucket.value > 0
                      ? 'bg-gradient-to-t from-primary/80 to-secondary group-hover:from-primary group-hover:to-secondary/80'
                      : 'bg-base-200'
                  }`}
                  style={{
                    height: bucket.value > 0 ? `${bucket.percent}%` : '3px',
                  }}
                />

                <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-neutral px-2 py-1 text-[10px] font-bold text-neutral-content shadow-lg group-hover:block">
                  {formatSum(bucket.value)}
                </div>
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

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-base-300/60 pt-3 text-[10px] font-semibold text-base-content/40">
        <span>
          {period === 'today'
            ? '08:00 dan 23:00 gacha'
            : `Jami ${chart.buckets.length} kun`}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2 rounded-sm bg-gradient-to-t from-primary/80 to-secondary" />
          To'langan tushum
        </span>
      </div>
    </section>
  )
}
