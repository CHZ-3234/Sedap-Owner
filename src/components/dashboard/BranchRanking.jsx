import { FiMapPin } from 'react-icons/fi'
import { CANCEL_ALERT_PERCENT } from '@/utils/analytics'
import { formatSum } from '@/utils/formatters'

export default function BranchRanking({ rows }) {
  return (
    <section className="surface p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
            <FiMapPin className="size-4 text-primary" />
            Filiallar reytingi
          </h2>
          <p className="mt-1 text-xs text-base-content/45">Tushum bo'yicha tartiblangan</p>
        </div>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">
          {rows.length} filial
        </span>
      </div>

      <div className="mt-5 space-y-4">
        {rows.map((row, index) => (
          <div key={row.id}>
            <div className="flex items-baseline justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold">
                  {index + 1}. {row.name}
                </p>
                <p className="text-[10px] font-semibold text-base-content/40">
                  {row.orders} buyurtma ·{' '}
                  <span
                    className={
                      row.cancelRate > CANCEL_ALERT_PERCENT ? 'font-extrabold text-error' : ''
                    }
                  >
                    {row.cancelled} bekor ({row.cancelRate.toFixed(1)}%)
                  </span>
                </p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xs font-extrabold tabular-nums">{formatSum(row.revenue)}</p>
                <p className="text-[10px] font-bold text-base-content/40">
                  {row.share.toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="mt-2 h-2 overflow-hidden rounded-full bg-base-200">
              <div
                className="h-full rounded-full bg-primary/75 transition-all"
                style={{ width: `${Math.max(2, row.share)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
