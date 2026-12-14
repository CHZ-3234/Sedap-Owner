import { FiUsers } from 'react-icons/fi'
import { CANCEL_ALERT_PERCENT } from '@/utils/analytics'
import { formatSum } from '@/utils/formatters'

export default function CashierBreakdown({ rows, branches }) {
  const branchName = (id) => branches.find((b) => Number(b.id) === Number(id))?.name || '—'

  return (
    <section className="surface p-5">
      <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
        <FiUsers className="size-4 text-primary" />
        Kassirlar kesimi
      </h2>
      <p className="mt-1 text-xs text-base-content/45">
        Kim qancha buyurtma olgan va qanchasi bekor bo'lgan
      </p>

      {rows.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="table table-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-base-content/45">
                <th>Kassir</th>
                <th className="text-right">Buyurtma</th>
                <th className="text-right">Tushum</th>
                <th className="text-right">Bekor</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <p className="text-xs font-extrabold">{row.name}</p>
                    <p className="text-[10px] text-base-content/45">
                      {branchName(row.branchId)}
                      {!row.active && ' · faol emas'}
                    </p>
                  </td>
                  <td className="text-right text-xs font-bold tabular-nums">{row.orders}</td>
                  <td className="text-right text-xs font-bold tabular-nums">
                    {formatSum(row.revenue)}
                  </td>
                  <td
                    className={`text-right text-xs font-bold tabular-nums ${
                      row.cancelRate > CANCEL_ALERT_PERCENT ? 'text-error' : 'text-base-content/60'
                    }`}
                  >
                    {row.cancelled} ({row.cancelRate.toFixed(1)}%)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-6 rounded-field bg-base-200/60 p-4 text-xs text-base-content/50">
          Bu davrda buyurtma yo'q.
        </p>
      )}
    </section>
  )
}
