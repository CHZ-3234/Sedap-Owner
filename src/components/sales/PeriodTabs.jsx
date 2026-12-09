import { periods } from '@/utils/analytics'

export default function PeriodTabs({ value, onChange }) {
  return (
    <div className="no-scrollbar inline-flex gap-1 overflow-x-auto rounded-full border border-base-300/70 bg-base-100 p-1">
      {periods.map((period) => {
        const active = value === period.id

        return (
          <button
            key={period.id}
            type="button"
            onClick={() => onChange(period.id)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              active
                ? 'bg-primary text-primary-content shadow-sm'
                : 'text-base-content/55 hover:bg-base-200 hover:text-base-content'
            }`}
          >
            {period.label}
          </button>
        )
      })}
    </div>
  )
}
