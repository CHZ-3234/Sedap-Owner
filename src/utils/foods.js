import { discountedPrice, hasActiveDiscount, isPaid, orderTime } from '@/utils/analytics'

const MONTH_SHORT = [
  'Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn',
  'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek',
]

// Price the customer pays today and the data needed to show the discount.
export function getPriceInfo(product, now = new Date()) {
  const active = hasActiveDiscount(product, now)
  return {
    active,
    price: active ? discountedPrice(product) : product.price,
    oldPrice: active ? product.price : null,
    percent: active ? Number(product.discount) : 0,
  }
}

export function matchesItem(item, product) {
  return item.productId != null
    ? Number(item.productId) === Number(product.id)
    : String(item.name || '').toLowerCase() === product.name.toLowerCase()
}

// Sales of one product from paid orders: totals, last 6 months and branches.
export function buildProductStats(orders, product, now = new Date()) {
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1)
    return {
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: MONTH_SHORT[date.getMonth()],
      qty: 0,
    }
  })
  const byBranch = new Map()
  let qty = 0
  let revenue = 0
  let orderCount = 0
  let lastSold = null

  orders.filter(isPaid).forEach((order) => {
    const items = (order.items || []).filter((item) => matchesItem(item, product))
    if (items.length === 0) return

    const time = orderTime(order)
    const itemQty = items.reduce((sum, item) => sum + Number(item.qty || 0), 0)
    const itemRevenue = items.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
      0,
    )

    qty += itemQty
    revenue += itemRevenue
    orderCount += 1
    if (time != null && (lastSold === null || time > lastSold)) lastSold = time

    if (time != null) {
      const date = new Date(time)
      const month = months.find((m) => m.key === `${date.getFullYear()}-${date.getMonth()}`)
      if (month) month.qty += itemQty
    }

    const branch = byBranch.get(order.branchId) || { branchId: order.branchId, qty: 0, revenue: 0 }
    branch.qty += itemQty
    branch.revenue += itemRevenue
    byBranch.set(order.branchId, branch)
  })

  return {
    qty,
    revenue,
    orderCount,
    lastSoldAt: lastSold ? new Date(lastSold).toISOString() : null,
    months,
    branches: [...byBranch.values()].sort((a, b) => b.qty - a.qty),
  }
}
