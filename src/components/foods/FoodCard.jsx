import { Link } from 'react-router-dom'
import ProductImage from '@/components/foods/ProductImage'
import { getPriceInfo } from '@/utils/foods'
import { formatSum } from '@/utils/formatters'

export default function FoodCard({ product }) {
  const price = getPriceInfo(product)

  return (
    <Link
      to={`/foods/${product.id}`}
      className={`surface group block overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md ${
        product.available === false ? 'opacity-70' : ''
      }`}
    >
      <div className="relative">
        <ProductImage product={product} className="aspect-[4/3] w-full" iconClass="text-5xl" />
        {price.active && (
          <span className="absolute left-2 top-2 rounded-full bg-error px-2 py-0.5 text-[11px] font-extrabold text-error-content">
            -{price.percent}%
          </span>
        )}
        {product.available === false && (
          <span className="absolute right-2 top-2 rounded-full bg-neutral px-2 py-0.5 text-[11px] font-bold text-neutral-content">
            Menyuda yo'q
          </span>
        )}
      </div>

      <div className="p-3.5">
        <h3 className="truncate text-sm font-extrabold group-hover:text-primary">
          {product.name}
        </h3>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-sm font-extrabold text-primary">{formatSum(price.price)}</span>
          {price.oldPrice && (
            <span className="text-xs font-semibold text-base-content/35 line-through">
              {formatSum(price.oldPrice)}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
