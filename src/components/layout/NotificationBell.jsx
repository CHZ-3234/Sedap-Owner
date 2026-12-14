import { FiBell } from 'react-icons/fi'
import { Link } from 'react-router-dom'
import useSlowProductAlerts from '@/hooks/useSlowProductAlerts'

// daisyUI dropdown stays open while it has focus; blur closes it after a click.
const closeDropdown = () => document.activeElement?.blur()

export default function NotificationBell() {
  const { alerts } = useSlowProductAlerts()
  const count = alerts.length

  return (
    <div className="dropdown dropdown-end">
      <div
        tabIndex={0}
        role="button"
        aria-label={`Bildirishnomalar: ${count} ta`}
        className="btn btn-circle btn-ghost btn-sm relative"
      >
        <FiBell className="size-5" />
        {count > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid min-w-4 place-items-center rounded-full bg-error px-1 text-[10px] font-extrabold leading-4 text-error-content">
            {count}
          </span>
        )}
      </div>

      <div
        tabIndex={0}
        className="dropdown-content z-50 mt-2 w-80 rounded-box border border-base-300/70 bg-base-100 p-3 shadow-xl"
      >
        <p className="px-1 text-xs font-extrabold">Bildirishnomalar</p>

        {count > 0 ? (
          <>
            <p className="mt-1 px-1 text-[11px] text-base-content/50">
              Bu mahsulotlar uzoq sotilmayapti — chegirma qo'ying yoki menyudan oling.
            </p>
            <ul className="mt-2 space-y-1">
              {alerts.map((product) => (
                <li key={product.id}>
                  <Link
                    to="/#slow-products"
                    onClick={closeDropdown}
                    className="flex items-center justify-between gap-3 rounded-field px-2 py-2 hover:bg-base-200"
                  >
                    <span className="truncate text-xs font-bold">{product.name}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        product.level === 'dead'
                          ? 'bg-error/10 text-error'
                          : 'bg-base-200 text-base-content/70'
                      }`}
                    >
                      {product.daysUnsold == null
                        ? 'hech sotilmagan'
                        : `${product.daysUnsold} kun sotilmagan`}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/#slow-products" onClick={closeDropdown} className="btn btn-primary btn-sm mt-2 w-full">
              Hammasini ko'rish
            </Link>
          </>
        ) : (
          <p className="mt-2 rounded-field bg-base-200/60 p-3 text-xs text-base-content/50">
            Yangi bildirishnoma yo'q.
          </p>
        )}
      </div>
    </div>
  )
}
