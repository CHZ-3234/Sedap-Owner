import { createPortal } from 'react-dom'
import { FiCheckCircle, FiEye, FiLock, FiX, FiXCircle } from 'react-icons/fi'
import { REASON_LABEL, summarizeChecks } from '@/utils/presence'
import { formatDate, formatTime } from '@/utils/formatters'

// The camera's presence checks for one worker's day, newest first.
export default function ChecksModal({ worker, record, dateValue, onClose }) {
  const summary = summarizeChecks(record)
  const rows = [...summary.checks].reverse()

  return createPortal(
    <div className="modal modal-open z-50">
      <div className="modal-box max-w-md p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <FiEye className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold">Yuz nazorati</h2>
              <p className="mt-0.5 text-xs text-base-content/50">{worker.fullName} · {formatDate(dateValue)}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn btn-square btn-ghost btn-sm" aria-label="Yopish">
            <FiX className="size-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 border-b border-base-300/70 p-5 text-center">
          <div className="rounded-field bg-success/10 p-2.5">
            <p className="text-lg font-extrabold text-success">{summary.passed}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Joyida</p>
          </div>
          <div className={`rounded-field p-2.5 ${summary.missed ? 'bg-error/10' : 'bg-base-200'}`}>
            <p className={`text-lg font-extrabold ${summary.missed ? 'text-error' : ''}`}>{summary.missed}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Topilmadi</p>
          </div>
          <div className={`rounded-field p-2.5 ${summary.locks ? 'bg-warning/15' : 'bg-base-200'}`}>
            <p className="text-lg font-extrabold">{summary.locks}</p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Qulflandi</p>
          </div>
        </div>

        <div className="max-h-80 overflow-y-auto p-5">
          {rows.length === 0 ? (
            <p className="text-center text-xs text-base-content/50">Bu kunda tekshiruv yozilmagan.</p>
          ) : (
            <ul className="space-y-2">
              {rows.map((check) => {
                const unlock = check.reason === 'unlock'
                const Icon = unlock ? FiLock : check.ok ? FiCheckCircle : FiXCircle
                const tone = unlock ? 'text-warning' : check.ok ? 'text-success' : 'text-error'
                return (
                  <li key={check.at} className="flex items-center gap-3 text-xs">
                    <Icon className={`size-4 shrink-0 ${tone}`} />
                    <span className="w-12 font-bold">{formatTime(check.at)}</span>
                    <span className={`font-semibold ${check.ok ? 'text-base-content/60' : 'text-error'}`}>
                      {REASON_LABEL[check.reason] || (check.ok ? 'Joyida' : 'Topilmadi')}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
      <button type="button" aria-label="Yopish" className="modal-backdrop" onClick={onClose} />
    </div>,
    document.body,
  )
}
