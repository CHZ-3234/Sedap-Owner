import { isLate, withSettings } from '@/utils/delays'
import { plannedDaysInMonth } from '@/utils/schedule'

// Monthly pay for one worker. Coming to work is not enough: part of the salary depends on the work done.
//   attendance = workedDays / plannedDays
//   result     = min(1, doneWork / norm)
//   earned     = salary * attendance * (fixedShare + (1 - fixedShare) * result)
//   penalty    = lateOrders * penaltyPercent% * salary   (cooks only, never more than earned)
//   net        = earned - penalty + bonus - advance
// What counts as "work done" depends on the role:
//   cook    - orders he prepared (ready or completed), norm = workedDays * cookDailyNorm
//   cashier - orders he took (not cancelled),          norm = workedDays * cashierDailyNorm
//   others  - orders of the worker's branch (manager, waiter, cleaner have no personal metric),
//             norm = plannedDays * branchDailyNorm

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

function inMonthLocal(order, monthValue) {
  const ordered = new Date(order.orderedAt)
  const key = `${ordered.getFullYear()}-${String(ordered.getMonth() + 1).padStart(2, '0')}`
  return key === monthValue
}

// Work done in the month and the norm it is compared with, by role.
export function workResult({ worker, orders, monthValue, workedDays, plannedDays, rules }) {
  const monthOrders = (orders || []).filter(
    (order) => order.status !== 'cancelled' && inMonthLocal(order, monthValue),
  )

  if (worker?.role === 'cooker') {
    const done = monthOrders.filter(
      (order) => order.cookerId === worker.id && ['ready', 'completed'].includes(order.status),
    ).length
    return { kind: 'cook', done, norm: workedDays * rules.cookDailyNorm }
  }
  if (worker?.role === 'cashier') {
    const done = monthOrders.filter((order) => order.cashierId === worker.id).length
    return { kind: 'cashier', done, norm: workedDays * rules.cashierDailyNorm }
  }
  const done = monthOrders.filter(
    (order) => String(order.branchId) === String(worker?.branchId),
  ).length
  return { kind: 'branch', done, norm: plannedDays * rules.branchDailyNorm }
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
  const attendanceRate = plannedDays > 0 ? Math.min(1, workedDays / plannedDays) : 0

  const work = workResult({ worker, orders, monthValue, workedDays, plannedDays, rules })
  const result = work.norm > 0 ? Math.min(1, work.done / work.norm) : 0
  const fixedShare = Math.min(1, Math.max(0, rules.fixedSharePercent / 100))
  const earned = Math.round(salary * attendanceRate * (fixedShare + (1 - fixedShare) * result))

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
    workKind: work.kind,
    workDone: work.done,
    workNorm: Math.round(work.norm * 10) / 10,
    workPercent: Math.round(result * 100),
    earned,
    lateCount,
    penalty,
    bonus,
    advance,
    net,
    paid: Boolean(adjustment?.paid),
  }
}
