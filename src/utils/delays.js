// Kitchen delay rules.
//
// When a cashier creates an order it gets `dueAt`:
//   orderedAt + baseDeadlineMin + extraPerOrderMin * (orders the cook still has ahead).
// The more the cook already has on the queue, the later the order is expected, so a
// rush does not punish the cook unfairly. An order is late when it became ready
// after `dueAt`, or is still not ready after `dueAt`.

export const DEFAULT_SETTINGS = {
  baseDeadlineMin: 15,
  extraPerOrderMin: 2,
  penaltyPercent: 1,
  shiftStartTime: '09:00',
  lateGraceMin: 15,
  // Pay: how much of the salary is fixed (by days worked); the rest depends on work done.
  fixedSharePercent: 50,
  cookDailyNorm: 1,
  cashierDailyNorm: 1,
  branchDailyNorm: 2,
}

const MINUTE = 60 * 1000
const ACTIVE_STATUSES = ['pending', 'preparing']

export function withSettings(settings) {
  return { ...DEFAULT_SETTINGS, ...(settings || {}) }
}

export function computeDueAt(orderedAt, queueAhead, settings) {
  const rules = withSettings(settings)
  const minutes = rules.baseDeadlineMin + rules.extraPerOrderMin * Math.max(0, queueAhead)
  return new Date(new Date(orderedAt).getTime() + minutes * MINUTE).toISOString()
}

function toTime(value) {
  const time = new Date(value).getTime()
  return Number.isFinite(time) ? time : null
}

function dueTime(order, settings) {
  const stored = toTime(order?.dueAt)
  if (stored !== null) return stored

  // Older orders have no `dueAt`: use the base deadline only.
  const ordered = toTime(order?.orderedAt)
  if (ordered === null) return null
  return ordered + withSettings(settings).baseDeadlineMin * MINUTE
}

// state: 'ontime' | 'late' | 'waiting' | 'none'
//   waiting  - still being prepared, deadline not reached yet
//   none     - cancelled, or the order has no kitchen timing data
// `overdue` is true while a late order is still not ready.
export function getDelay(order, settings, now = new Date()) {
  const status = String(order?.status).toLowerCase()
  const ordered = toTime(order?.orderedAt)
  const due = dueTime(order, settings)

  if (status === 'cancelled' || ordered === null || due === null) {
    return { state: 'none', lateMin: 0, durationMin: null, overdue: false }
  }

  const ready = toTime(order.readyAt)
  if (ready !== null) {
    const lateMin = Math.max(0, Math.ceil((ready - due) / MINUTE))
    return {
      state: ready > due ? 'late' : 'ontime',
      lateMin,
      durationMin: Math.round((ready - ordered) / MINUTE),
      overdue: false,
    }
  }

  if (ACTIVE_STATUSES.includes(status)) {
    const current = now.getTime()
    if (current > due) {
      return {
        state: 'late',
        lateMin: Math.ceil((current - due) / MINUTE),
        durationMin: Math.round((current - ordered) / MINUTE),
        overdue: true,
      }
    }
    return {
      state: 'waiting',
      lateMin: 0,
      durationMin: Math.round((current - ordered) / MINUTE),
      overdue: false,
    }
  }

  return { state: 'none', lateMin: 0, durationMin: null, overdue: false }
}

export function isLate(order, settings, now = new Date()) {
  return getDelay(order, settings, now).state === 'late'
}
