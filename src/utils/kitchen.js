import {
  isCancelled,
  isPaid,
  matchesBranch,
  orderTime,
  orderTotal,
} from '@/utils/analytics'
import { getDelay, withSettings } from '@/utils/delays'

const HOURS = Array.from({ length: 14 }, (_, index) => 9 + index) // 09:00 - 22:59

function inScope(order, range, branchId) {
  const time = orderTime(order)
  if (time == null || time < range.from || time >= range.to) return false
  return matchesBranch(order, branchId)
}

// Orders still in the kitchen have no final duration yet, so averages skip them.
function isFinished(entry) {
  return entry.delay.state !== 'waiting' && !entry.delay.overdue
}

function average(values) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null
}

// Kitchen and sales figures for the Analytics page.
export function buildKitchenStats({
  orders,
  workers,
  products,
  categories,
  settings,
  range,
  branchId,
  now = new Date(),
}) {
  const rules = withSettings(settings)
  const scoped = orders.filter((order) => inScope(order, range, branchId))
  const cancelled = scoped.filter(isCancelled)
  const cooked = scoped
    .filter((order) => !isCancelled(order))
    .map((order) => ({ order, delay: getDelay(order, rules, now) }))
  const timed = cooked.filter((entry) => entry.delay.state !== 'none')
  const late = timed.filter((entry) => entry.delay.state === 'late')

  const cooks = workers
    .filter((worker) => worker.role === 'cooker' && matchesBranch(worker, branchId))
    .map((worker) => {
      const mine = timed.filter((entry) => entry.order.cookerId === worker.id)
      const mineLate = mine.filter((entry) => entry.delay.state === 'late')
      const durations = mine.filter(isFinished).map((entry) => entry.delay.durationMin)
      const ratings = mine
        .map((entry) => Number(entry.order.rating))
        .filter((value) => Number.isFinite(value) && value > 0)
      const salary = Number(worker.salary) || 0

      return {
        worker,
        orders: mine.length,
        late: mineLate.length,
        lateRate: mine.length ? (mineLate.length / mine.length) * 100 : 0,
        avgMinutes: average(durations),
        avgRating: average(ratings),
        penalty: Math.round(mineLate.length * (rules.penaltyPercent / 100) * salary),
      }
    })
    .filter((row) => row.orders > 0)
    .sort((a, b) => b.late - a.late || b.orders - a.orders)

  const hours = HOURS.map((hour) => {
    const inHour = timed.filter((entry) => new Date(entry.order.orderedAt).getHours() === hour)
    return {
      hour,
      orders: inHour.length,
      late: inHour.filter((entry) => entry.delay.state === 'late').length,
    }
  })

  const categoryRevenue = new Map()
  scoped.filter(isPaid).forEach((order) => {
    ;(order.items || []).forEach((item) => {
      const product = products.find((p) => Number(p.id) === Number(item.productId))
      const key = product?.category || 'other'
      const entry = categoryRevenue.get(key) || { id: key, revenue: 0, qty: 0 }
      entry.revenue += Number(item.price || 0) * Number(item.qty || 0)
      entry.qty += Number(item.qty || 0)
      categoryRevenue.set(key, entry)
    })
  })
  const categoryRows = [...categoryRevenue.values()]
    .map((entry) => ({
      ...entry,
      name: categories.find((c) => c.id === entry.id)?.name || 'Boshqa',
    }))
    .sort((a, b) => b.revenue - a.revenue)

  const ratings = scoped
    .map((order) => Number(order.rating))
    .filter((value) => Number.isFinite(value) && value > 0)

  return {
    summary: {
      orders: cooked.length,
      timed: timed.length,
      late: late.length,
      lateRate: timed.length ? (late.length / timed.length) * 100 : 0,
      avgMinutes: average(timed.filter(isFinished).map((entry) => entry.delay.durationMin)),
      avgRating: average(ratings),
      penalty: cooks.reduce((sum, row) => sum + row.penalty, 0),
      cancelled: cancelled.length,
      cancelledAmount: cancelled.reduce((sum, order) => sum + orderTotal(order), 0),
    },
    cooks,
    hours,
    categories: categoryRows,
  }
}

