import { FiArrowDownRight, FiArrowUpRight, FiMinus } from 'react-icons/fi'
import { formatPercent } from '@/utils/formatters'

// invert: growth is bad (e.g. cancelled orders), so it is shown in red.
export default function TrendBadge({ value, invert = false }) {
  if (value == null) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-base-200 px-1.5 py-0.5 text-[10px] font-extrabold text-base-content/35">
        <FiMinus className="size-3" />
        —
      </span>
    )
  }

  const positive = value >= 0
  const good = invert ? value <= 0 : positive

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
        good ? 'bg-success/10 text-success' : 'bg-error/10 text-error'
      }`}
    >
      {positive ? (
        <FiArrowUpRight className="size-3" />
      ) : (
        <FiArrowDownRight className="size-3" />
      )}
      {formatPercent(value)}
    </span>
  )
}
