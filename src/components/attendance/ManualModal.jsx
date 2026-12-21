import { useState } from 'react'
import { createPortal } from 'react-dom'
import { FiClock, FiX } from 'react-icons/fi'
import { toTimeInput } from '@/utils/attendance'
import { formatDate } from '@/utils/formatters'

// Owner marks or corrects a worker's day by hand (sick leave, camera problem, a wrong face login).
export default function ManualModal({ worker, record, dateValue, shiftStartTime, saving, onClose, onSave, onRemove }) {
  const [arrived, setArrived] = useState(toTimeInput(record?.arrivedAt) || shiftStartTime)
  const [left, setLeft] = useState(toTimeInput(record?.leftAt))
  const [confirmRemove, setConfirmRemove] = useState(false)

  const valid = Boolean(arrived) && (!left || left > arrived)

  const submit = (event) => {
    event.preventDefault()
    if (valid) onSave({ arrived, left })
  }

  return createPortal(
    <div className="modal modal-open z-50">
      <form onSubmit={submit} className="modal-box max-w-md p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <FiClock className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold">Davomatni qo'lda belgilash</h2>
              <p className="mt-0.5 text-xs text-base-content/50">{worker.fullName} · {formatDate(dateValue)}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn btn-square btn-ghost btn-sm" aria-label="Yopish">
            <FiX className="size-4" />
          </button>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <div>
            <label htmlFor="att-arrived" className="field-label">Keldi (soat)</label>
            <input id="att-arrived" type="time" value={arrived} onChange={(e) => setArrived(e.target.value)} className="input w-full text-sm" required />
          </div>
          <div>
            <label htmlFor="att-left" className="field-label">Ketdi (soat, ixtiyoriy)</label>
            <input id="att-left" type="time" value={left} onChange={(e) => setLeft(e.target.value)} className="input w-full text-sm" />
          </div>
          {!valid && left && (
            <p className="text-xs font-semibold text-error sm:col-span-2">Ketish vaqti kelish vaqtidan keyin bo'lishi kerak.</p>
          )}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-base-300/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          {record ? (
            confirmRemove ? (
              <button type="button" onClick={onRemove} disabled={saving} className="btn btn-error btn-sm">
                Ha, yozuvni olib tashlash
              </button>
            ) : (
              <button type="button" onClick={() => setConfirmRemove(true)} className="btn btn-ghost btn-sm text-error">
                Kelmadi deb belgilash
              </button>
            )
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Bekor qilish</button>
            <button type="submit" disabled={!valid || saving} className="btn btn-primary btn-sm">
              {saving ? 'Saqlanmoqda...' : 'Saqlash'}
            </button>
          </div>
        </div>
      </form>
      <button type="button" aria-label="Modalni yopish" onClick={onClose} className="modal-backdrop" />
    </div>,
    document.body,
  )
}
