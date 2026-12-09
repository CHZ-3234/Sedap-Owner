import { FiMapPin } from 'react-icons/fi'
import { formatCompactSum, formatSum } from '@/utils/formatters'

export default function BranchBreakdown({ rows }) {
  return (
    <section className="surface p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
            <FiMapPin className="size-4 text-primary" />
            Filiallar bo'yicha
          </h2>
          <p className="mt-1 text-xs text-base-content/45">
            Tanlangan davr tushumi
          </p>
        </div>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-primary">
          {rows.length} filial
        </span>
      </div>

      {rows.length > 0 ? (
        <div className="mt-5 space-y-4">
          {rows.map((row) => (
            <div key={row.id}>
              <div className="flex items-baseline justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold">{row.name}</p>
                  <p className="text-[10px] font-semibold text-base-content/40">
                    {row.code} · {row.orders} chek
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-xs font-extrabold tabular-nums">
                    {formatSum(row.revenue)}
                  </p>
                  <p className="text-[10px] font-bold text-base-content/40">
                    {row.share.toFixed(1)}%
                  </p>
                </div>
              </div>

              <div className="mt-2 h-2 overflow-hidden rounded-full bg-base-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-primary to-secondary transition-all"
                  style={{ width: `${Math.max(2, row.share)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-6 rounded-field bg-base-200/60 p-4 text-xs text-base-content/50">
          Tanlangan davrda to'langan sotuvlar yo'q.
        </p>
      )}

      {rows.length > 0 && (
        <div className="mt-5 flex items-center justify-between border-t border-base-300/60 pt-3 text-[10px] font-semibold text-base-content/40">
          <span>Jami tushum</span>
          <span className="font-extrabold text-base-content/70">
            {formatCompactSum(rows.reduce((sum, row) => sum + row.revenue, 0))}{' '}
            so'm
          </span>
        </div>
      )}
    </section>
  )
}
