export const roleLabels = {
  owner: 'Owner',
  manager: 'Menejer',
  cashier: 'Kassir',
  cook: 'Oshpaz',
  courier: 'Kuryer',
}

export const statusMeta = {
  completed: { label: "To'landi", className: 'bg-success/10 text-success' },
  ready: { label: 'Tayyor', className: 'bg-info/10 text-info' },
  preparing: {
    label: 'Tayyorlanmoqda',
    className: 'bg-warning/15 text-warning',
  },
  pending: { label: 'Kutilmoqda', className: 'bg-base-200 text-base-content/55' },
  cancelled: { label: 'Bekor qilingan', className: 'bg-error/10 text-error' },
}

export function formatSum(value) {
  return `${new Intl.NumberFormat('uz-UZ').format(Number(value) || 0)} so'm`
}

export function formatCompactSum(value) {
  const amount = Number(value) || 0

  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1).replace('.0', '')} mln`
  }

  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)} ming`
  }

  return new Intl.NumberFormat('uz-UZ').format(amount)
}

export function formatNumber(value) {
  return new Intl.NumberFormat('uz-UZ').format(Number(value) || 0)
}

export function formatPercent(value, digits = 1) {
  if (value == null || Number.isNaN(value)) return null
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(digits)}%`
}

export function getInitials(fullName = '') {
  return fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function formatDate(value, options = {}) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  const months = [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ]
  const day = date.getDate()
  const month = months[date.getMonth()]
  const shortMonth = month.slice(0, 3)

  return `${day} ${options.short ? shortMonth : month}, ${date.getFullYear()}`
}

export function formatDateTime(value) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString('uz-UZ', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function formatTime(value) {
  if (!value) return '—'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleTimeString('uz-UZ', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export function getStatusMeta(status) {
  return statusMeta[String(status).toLowerCase()] || statusMeta.pending
}
