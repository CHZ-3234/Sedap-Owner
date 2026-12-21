import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowLeft,
  FiClock,
  FiEye,
  FiEyeOff,
  FiFileText,
  FiPercent,
  FiPlus,
  FiX,
  FiShoppingBag,
  FiTrendingUp,
} from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import StatCard from '@/components/common/StatCard'
import DiscountModal from '@/components/dashboard/DiscountModal'
import ProductImage from '@/components/foods/ProductImage'
import {
  fetchCategories,
  fetchProducts,
  selectCategories,
  selectProducts,
  selectProductsState,
  updateProduct,
} from '@/features/products/productsSlice'
import { fetchSales, selectOrders } from '@/features/sales/salesSlice'
import { fetchDirectory, selectBranches } from '@/features/workers/workersSlice'
import { buildProductStats, getPriceInfo } from '@/utils/foods'
import { formatDate, formatNumber, formatSum } from '@/utils/formatters'

export default function FoodDetailPage() {
  const { id } = useParams()
  const dispatch = useDispatch()
  const products = useSelector(selectProducts)
  const categories = useSelector(selectCategories)
  const orders = useSelector(selectOrders)
  const branches = useSelector(selectBranches)
  const { status, savingId } = useSelector(selectProductsState)
  const [discountOpen, setDiscountOpen] = useState(false)
  const [newIngredient, setNewIngredient] = useState('')

  useEffect(() => {
    dispatch(fetchProducts())
    dispatch(fetchCategories())
    dispatch(fetchSales())
    dispatch(fetchDirectory())
  }, [dispatch])

  const product = products.find((item) => String(item.id) === id)
  const stats = useMemo(
    () => (product ? buildProductStats(orders, product) : null),
    [orders, product],
  )

  if (!product) {
    return status === 'loading' || status === 'idle' ? (
      <div className="surface h-80 animate-pulse" />
    ) : (
      <EmptyState
        title="Taom topilmadi"
        description="Bu taom bazada yo'q yoki o'chirilgan."
        action={
          <Link to="/foods" className="btn btn-primary btn-sm">
            Taomlarga qaytish
          </Link>
        }
      />
    )
  }

  const price = getPriceInfo(product)
  const category = categories.find((item) => item.id === product.category)
  const off = product.available === false
  const saving = savingId === product.id
  const maxMonth = Math.max(1, ...stats.months.map((month) => month.qty))
  const branchName = (branchId) =>
    branches.find((branch) => String(branch.id) === String(branchId))?.name ||
    "O'chirilgan filial"

  const save = async (changes, message) => {
    const result = await dispatch(updateProduct({ id: product.id, changes }))
    if (updateProduct.fulfilled.match(result)) {
      toast.success(message)
      return true
    }
    toast.error(result.payload || "Saqlab bo'lmadi")
    return false
  }

  const ingredients = Array.isArray(product.ingredients) ? product.ingredients : []

  const saveIngredients = (next, message) => save({ ingredients: next }, message)

  const addIngredient = async (event) => {
    event.preventDefault()
    const name = newIngredient.trim().replace(/\s+/g, ' ')
    if (name.length < 2 || name.length > 40) {
      toast.error("Ingredient nomi 2 dan 40 belgigacha bo'lishi kerak")
      return
    }
    if (ingredients.some((item) => item.toLowerCase() === name.toLowerCase())) {
      toast.error("Bu ingredient ro'yxatda bor")
      return
    }
    if (ingredients.length >= 20) {
      toast.error("Ko'pi bilan 20 ta ingredient bo'ladi")
      return
    }
    const ok = await saveIngredients([...ingredients, name], `${name} qo'shildi`)
    if (ok) setNewIngredient('')
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <Link
        to="/foods"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-base-content/55 hover:text-primary"
      >
        <FiArrowLeft className="size-3.5" /> Taomlar
      </Link>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_1fr]">
        <ProductImage
          product={product}
          className="surface aspect-square w-full"
          iconClass="text-8xl"
        />

        <div className="surface space-y-5 p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-base-200 px-2.5 py-1 text-[11px] font-bold text-base-content/60">
                {category?.name || product.category}
              </span>
              <span
                className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  off ? 'bg-error/10 text-error' : 'bg-success/10 text-success'
                }`}
              >
                {off ? "Menyuda yo'q" : 'Menyuda'}
              </span>
              {price.active && (
                <span className="rounded-full bg-error px-2.5 py-1 text-[11px] font-extrabold text-error-content">
                  -{price.percent}%
                </span>
              )}
            </div>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {product.name}
            </h1>
          </div>

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/40">
              Narxi
            </p>
            <div className="mt-1 flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-primary">{formatSum(price.price)}</span>
              {price.oldPrice && (
                <span className="text-base font-semibold text-base-content/35 line-through">
                  {formatSum(price.oldPrice)}
                </span>
              )}
            </div>
            {price.active && product.discountUntil && (
              <p className="mt-1 text-xs font-medium text-base-content/50">
                Chegirma {formatDate(product.discountUntil)} gacha amal qiladi
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 border-t border-base-300/60 pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={() => setDiscountOpen(true)}
              className="btn btn-primary btn-sm gap-2"
            >
              <FiPercent className="size-4" />
              {price.active ? "Chegirmani o'zgartirish" : "Chegirma qo'yish"}
            </button>
            {price.active && (
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  save(
                    { discount: 0, discountUntil: null },
                    `${product.name}: chegirma olib tashlandi`,
                  )
                }
                className="btn btn-ghost btn-sm border-base-300"
              >
                Chegirmani olish
              </button>
            )}
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                save(
                  { available: off },
                  off
                    ? `${product.name} menyuga qaytarildi`
                    : `${product.name} menyudan olindi`,
                )
              }
              className="btn btn-ghost btn-sm gap-2 border-base-300"
            >
              {off ? <FiEye className="size-4" /> : <FiEyeOff className="size-4" />}
              {off ? 'Menyuga qaytarish' : 'Menyudan olish'}
            </button>
          </div>
        </div>
      </div>

      <section className="surface p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-extrabold">
            Ingredientlar <span className="text-base-content/40">· {ingredients.length}</span>
          </h2>
          <p className="text-xs text-base-content/45">
            Kassada mijoz istamagan ingredientni olib tashlashi mumkin
          </p>
        </div>

        {ingredients.length === 0 ? (
          <p className="mt-3 text-sm text-base-content/50">Ingredient kiritilmagan.</p>
        ) : (
          <ul className="mt-3 flex flex-wrap gap-2">
            {ingredients.map((name) => (
              <li
                key={name}
                className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 py-1 pl-3 pr-1.5 text-xs font-bold text-primary"
              >
                {name}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveIngredients(
                      ingredients.filter((item) => item !== name),
                      `${name} olib tashlandi`,
                    )
                  }
                  aria-label={`${name} ni olib tashlash`}
                  className="grid size-5 place-items-center rounded-full hover:bg-primary/15"
                >
                  <FiX className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={addIngredient} className="mt-4 flex gap-2 sm:max-w-md">
          <input
            value={newIngredient}
            onChange={(event) => setNewIngredient(event.target.value)}
            placeholder="Yangi ingredient, masalan: Zira"
            maxLength={40}
            className="input input-sm grow border-base-300 bg-base-100 text-sm"
          />
          <button type="submit" disabled={saving || !newIngredient.trim()} className="btn btn-primary btn-sm gap-1.5">
            <FiPlus className="size-4" /> Qo'shish
          </button>
        </form>
      </section>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Sotilgan"
          value={`${formatNumber(stats.qty)} dona`}
          hint="To'langan buyurtmalar, hamma davr"
          icon={FiShoppingBag}
        />
        <StatCard
          label="Tushum"
          value={formatSum(stats.revenue)}
          hint="Shu taomdan"
          icon={FiTrendingUp}
        />
        <StatCard
          label="Buyurtmalar"
          value={`${formatNumber(stats.orderCount)} ta`}
          hint="Shu taom bor buyurtmalar"
          icon={FiFileText}
        />
        <StatCard
          label="Oxirgi sotilgan"
          value={stats.lastSoldAt ? formatDate(stats.lastSoldAt, { short: true }) : 'Sotilmagan'}
          icon={FiClock}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="surface p-5">
          <h2 className="text-sm font-extrabold">Oxirgi 6 oy (dona)</h2>
          <div className="mt-4 flex h-40 items-end gap-3">
            {stats.months.map((month) => (
              <div key={month.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] font-bold text-base-content/55">{month.qty}</span>
                <div
                  className="w-full rounded-t-lg bg-primary/80"
                  style={{ height: `${Math.max(4, (month.qty / maxMonth) * 100)}%` }}
                />
                <span className="text-[11px] font-semibold text-base-content/40">{month.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="surface p-5">
          <h2 className="text-sm font-extrabold">Filiallar bo'yicha</h2>
          {stats.branches.length === 0 ? (
            <p className="mt-4 text-sm text-base-content/50">Bu taom hali sotilmagan.</p>
          ) : (
            <ul className="mt-3">
              {stats.branches.map((row) => (
                <li
                  key={row.branchId}
                  className="flex items-center justify-between gap-3 border-b border-base-300/50 py-2.5 text-sm last:border-b-0"
                >
                  <span className="font-semibold">{branchName(row.branchId)}</span>
                  <span className="text-right text-xs font-bold text-base-content/60">
                    {formatNumber(row.qty)} dona · {formatSum(row.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {discountOpen && (
        <DiscountModal
          product={product}
          saving={saving}
          onClose={() => setDiscountOpen(false)}
          onSave={async (changes) => {
            const ok = await save(changes, `${product.name}: ${changes.discount}% chegirma qo'yildi`)
            if (ok) setDiscountOpen(false)
          }}
        />
      )}
    </div>
  )
}
