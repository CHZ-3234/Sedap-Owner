import { FiAlertTriangle, FiEyeOff, FiPercent, FiRotateCcw } from 'react-icons/fi'
import { DEAD_DAYS, SLOW_DAYS, discountedPrice } from '@/utils/analytics'
import { formatDate, formatSum } from '@/utils/formatters'

const levelMeta = {
  dead: { label: `${DEAD_DAYS}+ kun`, className: 'bg-error/10 text-error' },
  slow: { label: `${SLOW_DAYS}+ kun`, className: 'bg-base-200 text-base-content/70' },
}

export default function SlowProducts({ rows, savingId, onDiscount, onRemoveDiscount, onToggleMenu }) {
  return (
    <section id="slow-products" className="surface scroll-mt-24 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
            <FiAlertTriangle className="size-4 text-error" />
            Sotilmayotgan mahsulotlar
          </h2>
          <p className="mt-1 text-xs text-base-content/45">
            {SLOW_DAYS} kundan beri sotilmagan — sekin, {DEAD_DAYS} kundan beri — o'lik.
            Chegirma qo'ying yoki menyudan oling.
          </p>
        </div>
        <span className="rounded-full bg-error/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-error">
          {rows.length} ta
        </span>
      </div>

      {rows.length > 0 ? (
        <div className="mt-4 overflow-x-auto">
          <table className="table table-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-base-content/45">
                <th>Mahsulot</th>
                <th>Oxirgi sotuv</th>
                <th>Narx</th>
                <th className="text-right">Amal</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const saving = savingId === row.id
                const meta = levelMeta[row.level]

                return (
                  <tr key={row.id} className={row.available === false ? 'opacity-60' : ''}>
                    <td>
                      <p className="text-xs font-extrabold">{row.name}</p>
                      <div className="mt-1 flex flex-wrap gap-1">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${meta.className}`}>
                          {meta.label}
                        </span>
                        {row.available === false && (
                          <span className="rounded-full bg-base-200 px-2 py-0.5 text-[10px] font-extrabold text-base-content/60">
                            Menyuda yo'q
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="text-xs">
                      {row.lastSoldAt ? (
                        <>
                          <p className="font-bold">{row.daysUnsold} kun oldin</p>
                          <p className="text-[10px] text-base-content/45">{formatDate(row.lastSoldAt)}</p>
                        </>
                      ) : (
                        <p className="font-bold">Hech qachon</p>
                      )}
                    </td>
                    <td className="text-xs">
                      {row.discountActive ? (
                        <>
                          <p className="font-extrabold text-primary">
                            {formatSum(discountedPrice(row))} (−{row.discount}%)
                          </p>
                          <p className="text-[10px] text-base-content/45">
                            {formatDate(row.discountUntil)} gacha
                          </p>
                        </>
                      ) : (
                        <p className="font-bold">{formatSum(row.price)}</p>
                      )}
                    </td>
                    <td>
                      <div className="flex justify-end gap-1.5">
                        {row.available !== false &&
                          (row.discountActive ? (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => onRemoveDiscount(row)}
                              className="btn btn-xs border border-base-300 bg-base-100"
                            >
                              Chegirmani olish
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={saving}
                              onClick={() => onDiscount(row)}
                              className="btn btn-primary btn-xs gap-1"
                            >
                              <FiPercent className="size-3" />
                              Chegirma
                            </button>
                          ))}
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => onToggleMenu(row)}
                          className="btn btn-xs gap-1 border border-base-300 bg-base-100"
                        >
                          {row.available === false ? (
                            <>
                              <FiRotateCcw className="size-3" />
                              Menyuga qaytarish
                            </>
                          ) : (
                            <>
                              <FiEyeOff className="size-3" />
                              Menyudan olish
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-6 rounded-field bg-base-200/60 p-4 text-xs text-base-content/50">
          Hamma mahsulotlar sotilyapti — {SLOW_DAYS} kundan ortiq sotilmagan mahsulot yo'q.
        </p>
      )}
    </section>
  )
}
