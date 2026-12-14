import { FiAward } from 'react-icons/fi'
import { formatNumber, formatSum } from '@/utils/formatters'

export default function TopProducts({ rows }) {
  return (
    <section className="surface p-5">
      <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
        <FiAward className="size-4 text-primary" />
        Top 5 taom
      </h2>
      <p className="mt-1 text-xs text-base-content/45">Sotilgan soni bo'yicha</p>

      {rows.length > 0 ? (
        <div className="mt-4 space-y-3">
          {rows.map((row, index) => (
            <div key={row.key} className="flex items-center gap-3">
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-xl text-xs font-extrabold ${
                  index === 0 ? 'bg-primary text-primary-content' : 'bg-base-200 text-base-content/60'
                }`}
              >
                {index + 1}
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-xs font-extrabold">{row.name}</p>
                  <p className="shrink-0 text-[10px] font-bold text-base-content/50">
                    {formatNumber(row.quantity)} ta
                  </p>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-base-200">
                  <div
                    className="h-full rounded-full bg-primary/60"
                    style={{ width: `${Math.max(4, row.percent)}%` }}
                  />
                </div>
              </div>

              <span className="w-24 shrink-0 text-right text-[10px] font-bold tabular-nums text-base-content/45">
                {formatSum(row.revenue)}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-field bg-base-200/60 p-4 text-xs text-base-content/50">
          Bu davrda sotuv yo'q.
        </p>
      )}
    </section>
  )
}
