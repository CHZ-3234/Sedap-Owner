import { formatDate } from '@/utils/formatters'

// Short Uzbek names (Intl 'uz-UZ' output differs between browsers).
const WEEKDAYS = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan']
const MONTHS_SHORT = [
  'Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn',
  'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek',
]

// Calendar periods: today, this week (from Monday), this month, this year.
export const periods = [
  { id: 'day', label: 'Kun' },
  { id: 'week', label: 'Hafta' },
  { id: 'month', label: 'Oy' },
  { id: 'year', label: 'Yil' },
]

export const periodLabels = {
  day: 'bugun',
  week: 'shu hafta',
  month: 'shu oy',
  year: 'shu yil',
}

export const previousLabels = {
  day: 'kechaga nisbatan',
  week: "o'tgan haftaga nisbatan",
  month: "o'tgan oyga nisbatan",
  year: "o'tgan yilga nisbatan",
}

// Unsold product thresholds (days without a paid sale).
export const SLOW_DAYS = 14
export const DEAD_DAYS = 30
// Cancel rate above this is shown in red.
export const CANCEL_ALERT_PERCENT = 10

const DAY = 24 * 60 * 60 * 1000

export function isPaid(order) {
  return String(order?.status).toLowerCase() === 'completed'
}

export function isCancelled(order) {
  return String(order?.status).toLowerCase() === 'cancelled'
}

export function orderTime(order) {
  const value = order?.orderedAt || order?.createdAt
  const time = new Date(value).getTime()
  return Number.isFinite(time) ? time : null
}

export function orderTotal(order) {
  const total = Number(order?.totalAmount)
  if (Number.isFinite(total) && total > 0) return total

  if (Array.isArray(order?.items)) {
    return order.items.reduce(
      (sum, item) => sum + Number(item.price || 0) * Number(item.qty || 0),
      0,
    )
  }

  return 0
}

export function matchesBranch(order, branchId) {
  if (branchId == null || branchId === 'all' || branchId === '') return true
  return Number(order.branchId) === Number(branchId)
}

export function percentChange(current, previous) {
  if (!previous) return null
  return ((current - previous) / previous) * 100
}

function startOfDay(date) {
  const value = new Date(date)
  value.setHours(0, 0, 0, 0)
  return value
}

// Start of the calendar period that contains `date`.
export function periodStart(period, date = new Date()) {
  const start = startOfDay(date)
  if (period === 'week') {
    const shift = (start.getDay() + 6) % 7 // Monday = 0
    start.setDate(start.getDate() - shift)
  }
  if (period === 'month') start.setDate(1)
  if (period === 'year') start.setMonth(0, 1)
  return start
}

function shiftPeriod(period, date, amount) {
  const value = new Date(date)
  if (period === 'day') value.setDate(value.getDate() + amount)
  if (period === 'week') value.setDate(value.getDate() + 7 * amount)
  if (period === 'month') value.setMonth(value.getMonth() + amount)
  if (period === 'year') value.setFullYear(value.getFullYear() + amount)
  return value
}

// Current period: from its calendar start until now.
export function getPeriodRange(period, now = new Date()) {
  return { from: periodStart(period, now).getTime(), to: now.getTime() }
}

// Previous period, cut at the same elapsed time so a half-finished day or
// month is compared fairly (e.g. this Monday 15:00 vs last Monday 15:00).
export function getPreviousPeriodRange(period, now = new Date()) {
  const start = periodStart(period, now)
  const previousStart = shiftPeriod(period, start, -1)
  const elapsed = now.getTime() - start.getTime()

  return {
    from: previousStart.getTime(),
    to: Math.min(previousStart.getTime() + elapsed, start.getTime()),
  }
}

function inRange(order, range, branchId) {
  const time = orderTime(order)
  if (time == null || time < range.from || time >= range.to) return false
  return matchesBranch(order, branchId)
}

function summarize(orders, range, branchId) {
  const scoped = orders.filter((order) => inRange(order, range, branchId))
  const paid = scoped.filter(isPaid)
  const cancelled = scoped.filter(isCancelled)
  const revenue = paid.reduce((sum, order) => sum + orderTotal(order), 0)

  return {
    revenue,
    orders: scoped.length,
    paidOrders: paid.length,
    cancelled: cancelled.length,
    cancelledAmount: cancelled.reduce((sum, order) => sum + orderTotal(order), 0),
    cancelRate: scoped.length ? (cancelled.length / scoped.length) * 100 : 0,
    average: paid.length ? revenue / paid.length : 0,
    customers: new Set(
      paid.map((order) => order.customerName?.trim() || String(order.id)),
    ).size,
    paid,
  }
}

// Chart buckets: day -> hours, week/month -> days, year -> months.
function chartBuckets(period, now) {
  const start = periodStart(period, now)
  const buckets = []

  if (period === 'day') {
    for (let hour = 9; hour <= 22; hour += 1) {
      const from = new Date(start)
      from.setHours(hour)
      const to = new Date(start)
      to.setHours(hour + 1)
      const hh = String(hour).padStart(2, '0')
      buckets.push({
        key: `h-${hour}`,
        from,
        to,
        label: hh,
        fullLabel: `${hh}:00 – ${String(hour + 1).padStart(2, '0')}:00`,
        showLabel: (hour - 9) % 3 === 0,
      })
    }
    return buckets
  }

  if (period === 'year') {
    for (let month = 0; month < 12; month += 1) {
      const from = new Date(start.getFullYear(), month, 1)
      const to = new Date(start.getFullYear(), month + 1, 1)
      buckets.push({
        key: `m-${month}`,
        from,
        to,
        label: MONTHS_SHORT[month],
        fullLabel: `${MONTHS_SHORT[month]} ${start.getFullYear()}`,
        showLabel: true,
      })
    }
    return buckets
  }

  const end = shiftPeriod(period, start, 1)
  for (let day = new Date(start), index = 0; day < end; index += 1) {
    const next = new Date(day)
    next.setDate(next.getDate() + 1)
    buckets.push({
      key: day.toISOString(),
      from: new Date(day),
      to: next,
      label: period === 'week' ? WEEKDAYS[day.getDay()] : String(day.getDate()),
      fullLabel: `${WEEKDAYS[day.getDay()]}, ${formatDate(day, { short: true, noYear: true })}`,
      showLabel: period === 'week' || index % 5 === 0,
    })
    day = next
  }
  return buckets
}

export function buildChart(orders, { period, branchId, now = new Date() }) {
  const buckets = chartBuckets(period, now).map((bucket) => {
    const scoped = orders.filter((order) =>
      inRange(order, { from: bucket.from.getTime(), to: bucket.to.getTime() }, branchId),
    )
    return {
      key: bucket.key,
      label: bucket.label,
      fullLabel: bucket.fullLabel,
      showLabel: bucket.showLabel,
      future: bucket.from.getTime() > now.getTime(),
      value: scoped.filter(isPaid).reduce((sum, order) => sum + orderTotal(order), 0),
      cancelled: scoped.filter(isCancelled).length,
    }
  })

  const max = Math.max(0, ...buckets.map((bucket) => bucket.value))
  return {
    buckets: buckets.map((bucket) => ({
      ...bucket,
      percent: max ? Math.max(3, (bucket.value / max) * 100) : 0,
    })),
    max,
    total: buckets.reduce((sum, bucket) => sum + bucket.value, 0),
  }
}

function groupStats(orders) {
  const paid = orders.filter(isPaid)
  const cancelled = orders.filter(isCancelled).length
  return {
    orders: orders.length,
    revenue: paid.reduce((sum, order) => sum + orderTotal(order), 0),
    cancelled,
    cancelRate: orders.length ? (cancelled / orders.length) * 100 : 0,
  }
}

export function buildBranchRanking(orders, branches, { range, branchId }) {
  const scoped = orders.filter((order) => inRange(order, range, branchId))
  const rows = branches
    .filter((branch) => matchesBranch({ branchId: branch.id }, branchId))
    .map((branch) => ({
      id: branch.id,
      name: branch.name,
      code: branch.code,
      ...groupStats(
        scoped.filter((order) => Number(order.branchId) === Number(branch.id)),
      ),
    }))

  // Orders of deleted branches stay in history as one "deleted branch" row.
  const known = new Set(branches.map((branch) => Number(branch.id)))
  const orphan = scoped.filter((order) => !known.has(Number(order.branchId)))
  if (orphan.length > 0 && (branchId == null || branchId === 'all' || branchId === '')) {
    rows.push({ id: 'deleted', name: "O'chirilgan filial", code: '—', ...groupStats(orphan) })
  }

  const total = rows.reduce((sum, row) => sum + row.revenue, 0)
  return rows
    .map((row) => ({ ...row, share: total ? (row.revenue / total) * 100 : 0 }))
    .sort((a, b) => b.revenue - a.revenue)
}

export function buildCashierBreakdown(orders, workers, { range, branchId }) {
  const scoped = orders.filter((order) => inRange(order, range, branchId))
  const byId = new Map(workers.map((worker) => [Number(worker.id), worker]))
  const ids = [...new Set(scoped.map((order) => Number(order.cashierId)))]

  return ids
    .map((id) => {
      const worker = byId.get(id)
      return {
        id,
        name: worker?.fullName || `Kassir #${id}`,
        branchId: worker?.branchId ?? null,
        active: worker ? worker.status === 'active' : false,
        ...groupStats(scoped.filter((order) => Number(order.cashierId) === id)),
      }
    })
    .sort((a, b) => b.revenue - a.revenue)
}

function itemKey(item) {
  return item.productId != null
    ? `id-${item.productId}`
    : `name-${String(item.name || '').toLowerCase()}`
}

export function buildTopProducts(orders, { range, branchId, limit = 5 }) {
  const totals = new Map()

  orders
    .filter((order) => isPaid(order) && inRange(order, range, branchId))
    .forEach((order) => {
      ;(order.items || []).forEach((item) => {
        const key = itemKey(item)
        const row = totals.get(key) || { key, name: item.name, quantity: 0, revenue: 0 }
        row.quantity += Number(item.qty || 0)
        row.revenue += Number(item.qty || 0) * Number(item.price || 0)
        totals.set(key, row)
      })
    })

  const rows = [...totals.values()].sort(
    (a, b) => b.quantity - a.quantity || b.revenue - a.revenue,
  )
  const top = rows[0]?.quantity || 0

  return rows.slice(0, limit).map((row) => ({
    ...row,
    percent: top ? (row.quantity / top) * 100 : 0,
  }))
}

export function hasActiveDiscount(product, now = new Date()) {
  if (!(Number(product?.discount) > 0)) return false
  if (!product.discountUntil) return true
  // discountUntil is a date (YYYY-MM-DD) and is valid until the end of that day.
  return new Date(`${product.discountUntil}T23:59:59`).getTime() >= now.getTime()
}

export function discountedPrice(product) {
  return Math.round((product.price * (100 - Number(product.discount))) / 100)
}

// Products without a paid sale for SLOW_DAYS+ days, all branches together.
export function buildSlowProducts(orders, products, now = new Date()) {
  const lastSold = new Map()

  orders.filter(isPaid).forEach((order) => {
    const time = orderTime(order)
    if (time == null) return
    ;(order.items || []).forEach((item) => {
      const product = products.find((p) =>
        item.productId != null
          ? Number(p.id) === Number(item.productId)
          : p.name.toLowerCase() === String(item.name || '').toLowerCase(),
      )
      if (!product) return
      lastSold.set(product.id, Math.max(lastSold.get(product.id) || 0, time))
    })
  })

  return products
    .map((product) => {
      const last = lastSold.get(product.id) || null
      const days = last ? Math.floor((now.getTime() - last) / DAY) : null
      return {
        ...product,
        lastSoldAt: last ? new Date(last).toISOString() : null,
        daysUnsold: days,
        level: days == null || days >= DEAD_DAYS ? 'dead' : 'slow',
        discountActive: hasActiveDiscount(product, now),
      }
    })
    .filter((product) => product.daysUnsold == null || product.daysUnsold >= SLOW_DAYS)
    .sort((a, b) => (b.daysUnsold ?? Infinity) - (a.daysUnsold ?? Infinity))
}

// Used by Sidebar, Branches and Profile pages.
export function buildTodayHighlights(orders, { branchId, now = new Date() }) {
  const summary = summarize(orders, getPeriodRange('day', now), branchId)
  return { ...summary, orders: summary.paidOrders }
}

export function buildAnalytics({
  orders,
  branches = [],
  workers = [],
  period,
  branchId,
  now = new Date(),
}) {
  const range = getPeriodRange(period, now)
  const current = summarize(orders, range, branchId)
  const previous = summarize(orders, getPreviousPeriodRange(period, now), branchId)

  return {
    range,
    summary: current,
    changes: {
      revenue: percentChange(current.revenue, previous.revenue),
      orders: percentChange(current.orders, previous.orders),
      cancelled: percentChange(current.cancelled, previous.cancelled),
      average: percentChange(current.average, previous.average),
    },
    chart: buildChart(orders, { period, branchId, now }),
    branches: buildBranchRanking(orders, branches, { range, branchId }),
    cashiers: buildCashierBreakdown(orders, workers, { range, branchId }),
    topProducts: buildTopProducts(orders, { range, branchId }),
  }
}
