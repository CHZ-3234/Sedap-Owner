import { useState } from 'react'
import { createPortal } from 'react-dom'
import { FiDollarSign, FiX } from 'react-icons/fi'
import { formatSum } from '@/utils/formatters'

// Owner enters a bonus and/or an advance for one worker and month.
export default function AdjustModal({ row, saving, onClose, onSave }) {
  const [bonus, setBonus] = useState(String(row.pay.bonus || ''))
  const [advance, setAdvance] = useState(String(row.pay.advance || ''))

  const bonusValue = Number(bonus) || 0
  const advanceValue = Number(advance) || 0
  const valid = bonusValue >= 0 && advanceValue >= 0 && bonusValue <= 50000000 && advanceValue <= 50000000
  const net = row.pay.earned - row.pay.penalty + bonusValue - advanceValue

  const submit = (event) => {
    event.preventDefault()
    if (valid) onSave({ bonus: bonusValue, advance: advanceValue })
  }

  // Portal: the page wrapper has a transform, which would trap a fixed modal.
  return createPortal(
    <div className="modal modal-open z-50">
      <form onSubmit={submit} className="modal-box max-w-md p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <FiDollarSign className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold">Bonus va avans</h2>
              <p className="mt-0.5 text-xs text-base-content/50">{row.worker.fullName}</p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="btn btn-square btn-ghost btn-sm" aria-label="Yopish">
            <FiX className="size-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label htmlFor="pay-bonus" className="field-label">Bonus (so'm)</label>
            <input id="pay-bonus" type="number" min="0" step="10000" value={bonus} onChange={(e) => setBonus(e.target.value)} className="input w-full text-sm" placeholder="0" />
          </div>
          <div>
            <label htmlFor="pay-advance" className="field-label">Avans (oldindan olgan, so'm)</label>
            <input id="pay-advance" type="number" min="0" step="10000" value={advance} onChange={(e) => setAdvance(e.target.value)} className="input w-full text-sm" placeholder="0" />
          </div>
          <dl className="space-y-1.5 rounded-field bg-base-200/60 p-3 text-xs">
            <div className="flex justify-between"><dt>Hisoblangan</dt><dd className="font-bold">{formatSum(row.pay.earned)}</dd></div>
            <div className="flex justify-between"><dt>Jarima</dt><dd className="font-bold text-error">−{formatSum(row.pay.penalty)}</dd></div>
            <div className="flex justify-between border-t border-base-300/70 pt-1.5 text-sm"><dt className="font-extrabold">Qo'lga tegadi</dt><dd className="font-extrabold text-primary">{formatSum(net)}</dd></div>
          </dl>
        </div>

        <div className="flex justify-end gap-2 border-t border-base-300/70 p-5">
          <button type="button" onClick={onClose} className="btn btn-ghost btn-sm">Bekor qilish</button>
          <button type="submit" disabled={!valid || saving} className="btn btn-primary btn-sm">
            {saving ? 'Saqlanmoqda...' : 'Saqlash'}
          </button>
        </div>
      </form>
      <button type="button" aria-label="Modalni yopish" onClick={onClose} className="modal-backdrop" />
    </div>,
    document.body,
  )
}
