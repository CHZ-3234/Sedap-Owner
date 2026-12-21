import { isLate, withSettings } from '@/utils/delays'
import { plannedDaysInMonth } from '@/utils/schedule'

// Monthly pay for one worker:
//   earned  = salary / plannedDays * workedDays
//   penalty = lateOrders * penaltyPercent% * salary   (cooks only, never more than earned)
//   net     = earned - penalty + bonus - advance
// plannedDays comes from the worker's schedule for that month, workedDays from attendance.

function inMonth(value, monthValue) {
  return typeof value === 'string' && value.startsWith(monthValue)
}

export function countWorkedDays(attendance, workerId, monthValue) {
  const days = new Set(
    (attendance || [])
      .filter((entry) => entry.workerId === workerId && inMonth(entry.date, monthValue))
      .map((entry) => entry.date),
  )
  return days.size
}

export function countLateOrders(orders, workerId, monthValue, settings, now = new Date()) {
  return (orders || []).filter((order) => {
    if (order.cookerId !== workerId) return false
    // Month of the order in local time, same as the attendance dates.
    const ordered = new Date(order.orderedAt)
    const key = `${ordered.getFullYear()}-${String(ordered.getMonth() + 1).padStart(2, '0')}`
    return key === monthValue && isLate(order, settings, now)
  }).length
}

export function calcPayroll({
  worker,
  attendance,
  orders,
  settings,
  adjustment,
  monthValue,
  now = new Date(),
}) {
  const rules = withSettings(settings)
  const salary = Number(worker?.salary) || 0
  const plannedDays = plannedDaysInMonth(worker, monthValue)
  const workedDays = countWorkedDays(attendance, worker?.id, monthValue)

  const earned = plannedDays > 0 ? Math.round((salary / plannedDays) * workedDays) : 0

  const isCook = worker?.role === 'cooker'
  const lateCount = isCook
    ? countLateOrders(orders, worker.id, monthValue, rules, now)
    : 0
  const rawPenalty = Math.round(lateCount * (rules.penaltyPercent / 100) * salary)
  const penalty = Math.min(rawPenalty, earned)

  const bonus = Number(adjustment?.bonus) || 0
  const advance = Number(adjustment?.advance) || 0
  const net = earned - penalty + bonus - advance

  return {
    salary,
    plannedDays,
    workedDays,
    earned,
    lateCount,
    penalty,
    bonus,
    advance,
    net,
    paid: Boolean(adjustment?.paid),
  }
}
