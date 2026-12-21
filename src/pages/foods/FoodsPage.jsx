import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiCoffee, FiEyeOff, FiGrid, FiPercent, FiSearch } from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import FoodCard from '@/components/foods/FoodCard'
import {
  fetchCategories,
  fetchProducts,
  selectCategories,
  selectProducts,
  selectProductsState,
} from '@/features/products/productsSlice'
import { hasActiveDiscount } from '@/utils/analytics'

const STATUS_FILTERS = [
  { id: 'all', label: 'Hammasi' },
  { id: 'menu', label: 'Menyuda' },
  { id: 'off', label: "Menyuda yo'q" },
  { id: 'discount', label: 'Chegirmada' },
]

export default function FoodsPage() {
  const dispatch = useDispatch()
  const products = useSelector(selectProducts)
  const categories = useSelector(selectCategories)
  const { status, error } = useSelector(selectProductsState)

  const [category, setCategory] = useState('all')
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    dispatch(fetchProducts())
    dispatch(fetchCategories())
  }, [dispatch])

  const stats = useMemo(
    () => ({
      total: products.length,
      off: products.filter((p) => p.available === false).length,
      discounted: products.filter((p) => hasActiveDiscount(p)).length,
    }),
    [products],
  )

  const visible = useMemo(() => {
    const text = query.trim().toLowerCase()
    return products.filter((product) => {
      if (category !== 'all' && product.category !== category) return false
      if (text && !product.name.toLowerCase().includes(text)) return false
      if (filter === 'menu') return product.available !== false
      if (filter === 'off') return product.available === false
      if (filter === 'discount') return hasActiveDiscount(product)
      return true
    })
  }, [products, category, filter, query])

  // "Hammasi" shows a section per category, a chosen category shows one grid.
  const sections = useMemo(() => {
    const known = categories
      .map((item) => ({
        id: item.id,
        name: item.name,
        image: item.image,
        items: visible.filter((product) => product.category === item.id),
      }))
    const knownIds = new Set(categories.map((item) => item.id))
    const other = visible.filter((product) => !knownIds.has(product.category))
    if (other.length > 0) known.push({ id: 'other', name: 'Boshqa', items: other })
    return known.filter((section) => section.items.length > 0)
  }, [categories, visible])

  const countOf = (id) => products.filter((p) => p.category === id).length
  const loading = status === 'loading' && products.length === 0

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Menyu"
        title="Taomlar"
        subtitle="Bazadagi barcha taomlar kategoriya bo'yicha: rasm, narx va chegirma. Kartani bossangiz batafsil sahifa ochiladi."
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Jami taomlar" value={`${stats.total} ta`} icon={FiCoffee} />
        <StatCard label="Kategoriyalar" value={`${categories.length} ta`} icon={FiGrid} />
        <StatCard
          label="Menyuda yo'q"
          value={`${stats.off} ta`}
          hint="Kassada ko'rinmaydi"
          icon={FiEyeOff}
        />
        <StatCard
          label="Chegirmada"
          value={`${stats.discounted} ta`}
          hint="Amaldagi chegirmalar"
          icon={FiPercent}
        />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-base-300/70 bg-base-100 p-1">
          {[{ id: 'all', name: 'Hammasi', count: products.length }, ...categories.map((c) => ({ ...c, count: countOf(c.id) }))].map(
            (item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategory(item.id)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
                  category === item.id
                    ? 'bg-primary text-primary-content shadow-sm'
                    : 'text-base-content/55 hover:bg-base-200 hover:text-base-content'
                }`}
              >
                {item.name} <span className="opacity-60">{item.count}</span>
              </button>
            ),
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-base-content/40" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Taom qidirish"
              className="input input-sm w-full border-base-300 bg-base-100 pl-9 text-xs font-semibold sm:w-52"
            />
          </div>
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            aria-label="Holat bo'yicha filtr"
            className="select select-sm border-base-300 bg-base-100 text-xs font-bold"
          >
            {STATUS_FILTERS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && <div className="surface h-60 animate-pulse" />}

      {!loading && status === 'failed' && products.length === 0 && (
        <EmptyState title="Taomlarni yuklab bo'lmadi" description={error} />
      )}

      {!loading && products.length > 0 && visible.length === 0 && (
        <EmptyState
          icon={FiSearch}
          title="Taom topilmadi"
          description="Qidiruv yoki filtrni o'zgartirib ko'ring."
        />
      )}

      {!loading &&
        (category === 'all' ? (
          sections.map((section) => (
            <section key={section.id} className="space-y-3">
              <h2 className="flex items-center gap-2.5 text-sm font-extrabold">
                {section.image && (
                  <img
                    src={section.image}
                    alt=""
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.display = 'none'
                    }}
                    className="size-9 rounded-xl object-cover"
                  />
                )}
                {section.name}
                <span className="rounded-full bg-base-200 px-2 py-0.5 text-[11px] font-bold text-base-content/50">
                  {section.items.length}
                </span>
              </h2>
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
                {section.items.map((product) => (
                  <FoodCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ))
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {visible.map((product) => (
              <FoodCard key={product.id} product={product} />
            ))}
          </div>
        ))}
    </div>
  )
}
