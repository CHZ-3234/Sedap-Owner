import { withSettings } from '@/utils/delays'
import { isScheduledOn } from '@/utils/schedule'

const MINUTE = 60 * 1000

// Local Date for "YYYY-MM-DD" + "HH:MM".
export function atTime(dateValue, time) {
  return new Date(`${dateValue}T${time}:00`)
}

export function toTimeInput(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

// state: present | late | absent | waiting | off | future
export function getAttendanceState({ worker, record, dateValue, todayValue, settings, now }) {
  if (record) {
    const rules = withSettings(settings)
    const limit = atTime(dateValue, rules.shiftStartTime).getTime() + rules.lateGraceMin * MINUTE
    const late = new Date(record.arrivedAt).getTime() > limit
    return late
      ? { key: 'late', label: 'Kech keldi', className: 'bg-warning/15 text-warning' }
      : { key: 'present', label: 'Keldi', className: 'bg-success/10 text-success' }
  }

  if (dateValue > todayValue) return { key: 'future', label: '—', className: 'text-base-content/30' }
  if (!isScheduledOn(worker, dateValue)) {
    return { key: 'off', label: 'Dam kuni', className: 'bg-base-200 text-base-content/55' }
  }

  if (dateValue === todayValue) {
    const rules = withSettings(settings)
    const limit = atTime(dateValue, rules.shiftStartTime).getTime() + rules.lateGraceMin * MINUTE
    if (now.getTime() <= limit) {
      return { key: 'waiting', label: 'Hali kelmadi', className: 'bg-base-200 text-base-content/55' }
    }
  }
  return { key: 'absent', label: 'Kelmadi', className: 'bg-error/10 text-error' }
}
