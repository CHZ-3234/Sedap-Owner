import { FiFileText, FiShoppingBag } from 'react-icons/fi'
import { formatSum, formatTime, getStatusMeta } from '@/utils/formatters'
import { itemCount } from '@/utils/analytics'

export default function RecentOrders({ orders, branches }) {
  const branchNames = Object.fromEntries(
    branches.map((branch) => [String(branch.id), branch.name]),
  )

  return (
    <section className="surface overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-300/70 p-5">
        <div>
          <h2 className="inline-flex items-center gap-2 text-sm font-extrabold">
            <FiFileText className="size-4 text-primary" />
            So'nggi buyurtmalar
          </h2>
          <p className="mt-1 text-xs text-base-content/45">
            Tanlangan davrdagi eng yangi {orders.length} ta yozuv
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-base-200/80 px-2.5 py-1 text-[10px] font-bold text-base-content/50">
          <FiShoppingBag className="size-3" />
          Tushum faqat to'langanlarga
        </span>
      </div>

      {orders.length > 0 ? (
        <div className="overflow-x-auto">
          <div className="min-w-[760px]">
            <div className="grid grid-cols-[1.2fr_1.2fr_1fr_0.9fr_0.75fr] gap-3 border-b border-base-300/70 bg-base-200/50 px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-base-content/40">
              <span>Buyurtma</span>
              <span>Mijoz</span>
              <span>Filial</span>
              <span>Holat</span>
              <span className="text-right">Summa</span>
            </div>

            {orders.map((order) => {
              const status = getStatusMeta(order.status)
              const paid = String(order.status).toLowerCase() === 'completed'

              return (
                <div
                  key={order.id}
                  className="data-row grid-cols-[1.2fr_1.2fr_1fr_0.9fr_0.75fr]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold">
                      {order.orderNumber || `#${order.id}`}
                    </p>
                    <p className="mt-0.5 text-[10px] font-semibold text-base-content/40">
                      {formatTime(order.orderedAt)} · {itemCount(order)} ta mahsulot
                    </p>
                  </div>

                  <p className="truncate text-xs font-semibold">
                    {order.customerName || 'Mijoz ko‘rsatilmagan'}
                  </p>

                  <p className="truncate text-xs font-semibold text-base-content/55">
                    {branchNames[String(order.branchId)] ||
                      `Filial ${order.branchId ?? '—'}`}
                  </p>

                  <span
                    className={`w-fit rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${status.className}`}
                  >
                    {status.label}
                  </span>

                  <p
                    className={`text-right text-xs font-extrabold tabular-nums ${
                      paid ? '' : 'text-base-content/35 line-through'
                    }`}
                  >
                    {formatSum(order.totalAmount)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        <p className="px-5 py-10 text-center text-xs text-base-content/50">
          Tanlangan davr va filial uchun buyurtma topilmadi.
        </p>
      )}
    </section>
  )
}
