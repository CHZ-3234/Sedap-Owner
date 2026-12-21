// Work schedules. Workers are either on a "2/2" rotation (two days on,
// two days off, counted from `shiftStartDate`) or "daily" (every day but Sunday).
// Dates are local calendar keys: "YYYY-MM-DD".

export const scheduleLabels = {
  '2/2': '2 kun ish, 2 kun dam',
  daily: 'Har kuni (yakshanbadan tashqari)',
}

const DAY = 24 * 60 * 60 * 1000

function pad(value) {
  return String(value).padStart(2, '0')
}

export function dateKey(date = new Date()) {
  const value = new Date(date)
  return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
}

export function monthKey(date = new Date()) {
  return dateKey(date).slice(0, 7)
}

// Days since the epoch for a "YYYY-MM-DD" key (timezone independent).
function dayNumber(key) {
  const [year, month, day] = key.split('-').map(Number)
  return Math.round(Date.UTC(year, month - 1, day) / DAY)
}

export function isScheduledOn(worker, key) {
  if (!worker) return false

  if (worker.schedule === '2/2' && worker.shiftStartDate) {
    const offset = dayNumber(key) - dayNumber(worker.shiftStartDate)
    return ((offset % 4) + 4) % 4 < 2
  }

  // Sunday (0) is a day off for the "daily" schedule.
  const [year, month, day] = key.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay() !== 0
}

export function daysOfMonth(monthValue) {
  const [year, month] = monthValue.split('-').map(Number)
  const count = new Date(year, month, 0).getDate()
  return Array.from({ length: count }, (_, index) => `${monthValue}-${pad(index + 1)}`)
}

// How many days the worker is supposed to work in the month.
// Days before the worker was added (`createdAt`) do not count.
export function plannedDaysInMonth(worker, monthValue) {
  const hired = worker?.createdAt ? dateKey(worker.createdAt) : null
  return daysOfMonth(monthValue).filter(
    (key) => (!hired || key >= hired) && isScheduledOn(worker, key),
  ).length
}
