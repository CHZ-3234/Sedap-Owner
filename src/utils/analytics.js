import { menuByName } from '@/data/menu'
import { formatDate } from '@/utils/formatters'

// Short Uzbek weekday names (Intl 'uz-UZ' output differs between browsers).
const WEEKDAYS = ['Yak', 'Dush', 'Sesh', 'Chor', 'Pay', 'Juma', 'Shan']

export const periods = [
  { id: 'today', label: 'Bugun' },
  { id: 'week', label: '1 hafta' },
  { id: 'month', label: '1 oy' },
]

const DAY = 24 * 60 * 60 * 1000
const PAID_STATUS = 'completed'

export const periodLabels = {
  today: 'bugun',
  week: 'oxirgi 7 kun',
  month: 'oxirgi 30 kun',
}

export function isPaid(order) {
  return String(order?.status).toLowerCase() === PAID_STATUS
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

export function itemCount(order) {
  if (!Array.isArray(order?.items)) return 0
  return order.items.reduce((sum, item) => sum + Number(item.qty || 0), 0)
}

export function matchesBranch(order, branchId) {
  if (branchId == null || branchId === 'all' || branchId === '') return true
  return Number(order.branchId) === Number(branchId)
}

function startOfDay(date) {
  const value = new Date(date)
  value.setHours(0, 0, 0, 0)
  return value
}

function addDays(date, amount) {
  const value = new Date(date)
  value.setDate(value.getDate() + amount)
  return value
}

export function getPeriodRange(period, now = new Date()) {
  const start = startOfDay(now)
  if (period === 'week') start.setDate(start.getDate() - 6)
  if (period === 'month') start.setDate(start.getDate() - 29)

  return { from: start.getTime(), to: now.getTime() }
}

export function getPreviousPeriodRange(period, now = new Date()) {
  const current = getPeriodRange(period, now)
  const boundary = new Date(current.from)

  if (period === 'today') {
    return { from: boundary.getTime() - DAY, to: boundary.getTime() }
  }

  if (period === 'week') {
    return { from: boundary.getTime() - 7 * DAY, to: boundary.getTime() }
  }

  return { from: boundary.getTime() - 30 * DAY, to: boundary.getTime() }
}

export function percentChange(current, previous) {
  if (!previous) return null
  return ((current - previous) / previous) * 100
}

function summarize(orders, range, branchId) {
  const scoped = orders.filter((order) => {
    const time = orderTime(order)
    if (time == null || time < range.from || time >= range.to) return false
    return matchesBranch(order, branchId)
  })

  const paid = scoped.filter(isPaid)
  const revenue = paid.reduce((sum, order) => sum + orderTotal(order), 0)
  const customers = new Set(
    paid.map((order) => order.customerName?.trim() || String(order.id)),
  ).size

  return {
    revenue,
    orders: paid.length,
    customers,
    average: paid.length ? revenue / paid.length : 0,
    allOrders: scoped.length,
    paid,
  }
}

function averageRating(paidOrders) {
  const rated = paidOrders.filter((order) => Number(order.rating) > 0)
  if (!rated.length) return null
  return (
    rated.reduce((sum, order) => sum + Number(order.rating), 0) / rated.length
  )
}

export function buildChart(orders, { period, branchId, now = new Date() }) {
  const paid = orders.filter(isPaid)

  if (period === 'today') {
    const buckets = []

    for (let hour = 8; hour <= 22; hour += 1) {
      const start = new Date(now)
      start.setHours(hour, 0, 0, 0)
      const end = new Date(now)
      end.setHours(hour + 1, 0, 0, 0)

      const value = paid
        .filter((order) => {
          const time = orderTime(order)
          return (
            time != null &&
            time >= start.getTime() &&
            time < end.getTime() &&
            matchesBranch(order, branchId)
          )
        })
        .reduce((sum, order) => sum + orderTotal(order), 0)

      buckets.push({
        key: `h-${hour}`,
        label: String(hour).padStart(2, '0'),
        fullLabel: `${String(hour).padStart(2, '0')}:00 – ${String(
          hour + 1,
        ).padStart(2, '0')}:00`,
        value,
        showLabel: (hour - 8) % 3 === 0,
      })
    }

    return finishChart(buckets)
  }

  const days = period === 'week' ? 7 : 30
  const start = startOfDay(now)
  start.setDate(start.getDate() - (days - 1))

  const buckets = []

  for (let index = 0; index < days; index += 1) {
    const day = addDays(start, index)
    const dayEnd = addDays(day, 1)

    const value = paid
      .filter((order) => {
        const time = orderTime(order)
        return (
          time != null &&
          time >= day.getTime() &&
          time < dayEnd.getTime() &&
          matchesBranch(order, branchId)
        )
      })
      .reduce((sum, order) => sum + orderTotal(order), 0)

    buckets.push({
      key: day.toISOString(),
      label:
        period === 'week'
          ? WEEKDAYS[day.getDay()]
          : String(day.getDate()).padStart(2, '0'),
      fullLabel: `${WEEKDAYS[day.getDay()]}, ${formatDate(day, { short: true, noYear: true })}`,
      value,
      showLabel: period === 'week' ? true : index % 5 === 0 || index === days - 1,
    })
  }

  return finishChart(buckets)
}

function finishChart(buckets) {
  const max = Math.max(0, ...buckets.map((bucket) => bucket.value))
  const total = buckets.reduce((sum, bucket) => sum + bucket.value, 0)

  return {
    buckets: buckets.map((bucket) => ({
      ...bucket,
      percent: max ? Math.max(3, (bucket.value / max) * 100) : 0,
    })),
    max,
    total,
  }
}

export function buildBranchBreakdown(
  orders,
  branches,
  { period, branchId, now = new Date() },
) {
  const range = getPeriodRange(period, now)
  const scoped = orders.filter((order) => {
    const time = orderTime(order)
    if (time == null || time < range.from || time >= range.to) return false
    if (!isPaid(order)) return false
    return matchesBranch(order, branchId)
  })

  const visible = branches.filter(
    (branch) =>
      branchId == null ||
      branchId === 'all' ||
      branchId === '' ||
      Number(branch.id) === Number(branchId),
  )
  const rows = visible.map((branch) => {
    const branchOrders = scoped.filter(
      (order) => Number(order.branchId) === Number(branch.id),
    )

    return {
      id: branch.id,
      name: branch.name,
      code: branch.code,
      revenue: branchOrders.reduce(
        (sum, order) => sum + orderTotal(order),
        0,
      ),
      orders: branchOrders.length,
    }
  })

  const total = rows.reduce((sum, row) => sum + row.revenue, 0)

  return rows
    .map((row) => ({
      ...row,
      share: total ? (row.revenue / total) * 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)
}

export function buildTopProducts(
  orders,
  { period, branchId, now = new Date(), limit = 5 },
) {
  const range = getPeriodRange(period, now)
  const totals = new Map()

  orders.forEach((order) => {
    const time = orderTime(order)
    if (
      time == null ||
      time < range.from ||
      time >= range.to ||
      !isPaid(order) ||
      !matchesBranch(order, branchId) ||
      !Array.isArray(order.items)
    ) {
      return
    }

    order.items.forEach((item) => {
      const key = String(item.name || '').toLowerCase()
      if (!key) return

      const existing = totals.get(key) || {
        name: item.name,
        emoji: menuByName[key]?.emoji || '🍽️',
        quantity: 0,
        revenue: 0,
      }

      existing.quantity += Number(item.qty || 0)
      existing.revenue += Number(item.qty || 0) * Number(item.price || 0)
      totals.set(key, existing)
    })
  })

  const rows = [...totals.values()].sort(
    (a, b) => b.quantity - a.quantity || b.revenue - a.revenue,
  )

  const topQuantity = rows[0]?.quantity || 0

  return rows.slice(0, limit).map((row) => ({
    ...row,
    percent: topQuantity ? (row.quantity / topQuantity) * 100 : 0,
  }))
}

export function buildRecentOrders(
  orders,
  { period, branchId, now = new Date(), limit = 8 },
) {
  const range = getPeriodRange(period, now)

  return orders
    .filter((order) => {
      const time = orderTime(order)
      return (
        time != null &&
        time >= range.from &&
        time < range.to &&
        matchesBranch(order, branchId)
      )
    })
    .sort((a, b) => orderTime(b) - orderTime(a))
    .slice(0, limit)
}

export function buildTodayHighlights(orders, { branchId, now = new Date() }) {
  const range = getPeriodRange('today', now)
  const summary = summarize(orders, range, branchId)
  const yesterday = summarize(
    orders,
    getPreviousPeriodRange('today', now),
    branchId,
  )

  const hourly = []
  for (let hour = 8; hour <= 22; hour += 1) {
    const total = summary.paid
      .filter((order) => new Date(order.orderedAt).getHours() === hour)
      .reduce((sum, order) => sum + orderTotal(order), 0)
    hourly.push({ hour, total })
  }

  const peak = hourly.reduce(
    (best, item) => (item.total > best.total ? item : best),
    { hour: null, total: 0 },
  )

  return {
    ...summary,
    rating: averageRating(summary.paid),
    peakHour: peak.total > 0 ? peak.hour : null,
    peakTotal: peak.total,
    revenueChange: percentChange(summary.revenue, yesterday.revenue),
    customersChange: percentChange(summary.customers, yesterday.customers),
  }
}

export function buildAnalytics({
  orders,
  branches,
  period,
  branchId,
  now = new Date(),
}) {
  const range = getPeriodRange(period, now)
  const previousRange = getPreviousPeriodRange(period, now)

  const current = summarize(orders, range, branchId)
  const previous = summarize(orders, previousRange, branchId)

  return {
    range,
    summary: {
      revenue: current.revenue,
      orders: current.orders,
      customers: current.customers,
      average: current.average,
      allOrders: current.allOrders,
      rating: averageRating(current.paid),
    },
    changes: {
      revenue: percentChange(current.revenue, previous.revenue),
      orders: percentChange(current.orders, previous.orders),
      customers: percentChange(current.customers, previous.customers),
      average: percentChange(current.average, previous.average),
    },
    previous: {
      revenue: previous.revenue,
      orders: previous.orders,
      customers: previous.customers,
      average: previous.average,
    },
    chart: buildChart(orders, { period, branchId, now }),
    branches: buildBranchBreakdown(orders, branches, {
      period,
      branchId,
      now,
    }),
    topProducts: buildTopProducts(orders, { period, branchId, now }),
    recent: buildRecentOrders(orders, { period, branchId, now }),
    today: buildTodayHighlights(orders, { branchId, now }),
  }
}
