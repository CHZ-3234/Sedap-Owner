import { isCancelled, isPaid, orderTime, orderTotal } from '@/utils/analytics'
import { dateKey } from '@/utils/schedule'

export const WEEKDAYS_MON = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya']

export const MONTH_NAMES = [
  'Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun',
  'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr',
]

// Month grid starting on Monday. Cells outside the month have `inMonth: false`.
export function buildMonthGrid(orders, { year, month, branchId }) {
  const perDay = new Map()

  orders.forEach((order) => {
    if (branchId != null && String(order.branchId) !== String(branchId)) return
    const time = orderTime(order)
    if (time == null) return

    const key = dateKey(new Date(time))
    const entry = perDay.get(key) || { count: 0, cancelled: 0, revenue: 0, orders: [] }
    entry.count += 1
    if (isCancelled(order)) entry.cancelled += 1
    if (isPaid(order)) entry.revenue += orderTotal(order)
    entry.orders.push(order)
    perDay.set(key, entry)
  })

  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7 // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = []

  for (let index = 0; index < Math.ceil((offset + daysInMonth) / 7) * 7; index += 1) {
    const date = new Date(year, month, 1 - offset + index)
    const key = dateKey(date)
    const entry = perDay.get(key)
    cells.push({
      key,
      day: date.getDate(),
      inMonth: date.getMonth() === month,
      count: entry?.count || 0,
      cancelled: entry?.cancelled || 0,
      revenue: entry?.revenue || 0,
      orders: entry?.orders || [],
    })
  }

  const monthCells = cells.filter((cell) => cell.inMonth)
  const total = monthCells.reduce((sum, cell) => sum + cell.count, 0)
  const revenue = monthCells.reduce((sum, cell) => sum + cell.revenue, 0)
  const busiest = monthCells.reduce(
    (best, cell) => (cell.count > (best?.count || 0) ? cell : best),
    null,
  )

  return {
    cells,
    total,
    revenue,
    busiest,
    maxCount: Math.max(0, ...monthCells.map((cell) => cell.count)),
  }
}
