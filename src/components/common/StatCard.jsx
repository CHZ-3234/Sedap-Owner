import TrendBadge from '@/components/common/TrendBadge'

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'bg-primary/10 text-primary',
  trend,
  trendLabel,
  invertTrend = false,
  danger = false,
}) {
  return (
    <div className={`surface p-4 ${danger ? 'border-error/40 bg-error/5' : ''}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold text-base-content/45">{label}</p>
          <p className="mt-2 truncate text-xl font-extrabold tracking-tight">
            {value}
          </p>
          {hint && (
            <p className="mt-1 text-[11px] font-medium text-base-content/40">
              {hint}
            </p>
          )}
        </div>
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ${
            danger ? 'bg-error/10 text-error' : tone
          }`}
        >
          <Icon className="size-4" />
        </span>
      </div>

      {trend !== undefined && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-base-300/60 pt-2.5">
          <TrendBadge value={trend} invert={invertTrend} />
          <span className="text-[10px] font-semibold text-base-content/30">
            {trendLabel || 'oldingi davr'}
          </span>
        </div>
      )}
    </div>
  )
}
