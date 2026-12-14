import { useState } from 'react'
import { createPortal } from 'react-dom'
import { FiPercent, FiX } from 'react-icons/fi'
import { formatSum } from '@/utils/formatters'

const PRESETS = [10, 20, 30, 50]

function toInputDate(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

function inDays(days) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return toInputDate(date)
}

export default function DiscountModal({ product, saving, onClose, onSave }) {
  const [percent, setPercent] = useState(product.discount > 0 ? product.discount : 20)
  const [until, setUntil] = useState(product.discountUntil || inDays(7))
  const [minDate] = useState(() => inDays(0))

  const value = Number(percent)
  const valid = Number.isInteger(value) && value >= 1 && value <= 90 && Boolean(until)
  const newPrice = Math.round((product.price * (100 - (valid ? value : 0))) / 100)

  const submit = (event) => {
    event.preventDefault()
    if (valid) onSave({ discount: value, discountUntil: until })
  }

  // Portal: the page wrapper has a transform, which would trap a fixed modal.
  return createPortal(
    <div className="modal modal-open z-50">
      <form onSubmit={submit} className="modal-box max-w-md p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <FiPercent className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold">Chegirma qo'yish</h2>
              <p className="mt-0.5 text-xs text-base-content/50">
                {product.name} · hozir {formatSum(product.price)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="btn btn-square btn-ghost btn-sm"
            aria-label="Yopish"
          >
            <FiX className="size-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <p className="text-xs font-bold text-base-content/60">Chegirma foizi</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPercent(preset)}
                  className={`btn btn-sm ${value === preset ? 'btn-primary' : 'border border-base-300 bg-base-100'}`}
                >
                  {preset}%
                </button>
              ))}
              <label className="input input-sm w-28">
                <input
                  type="number"
                  min="1"
                  max="90"
                  value={percent}
                  onChange={(event) => setPercent(event.target.value)}
                  aria-label="Chegirma foizi"
                />
                %
              </label>
            </div>
          </div>

          <label className="block">
            <span className="text-xs font-bold text-base-content/60">Tugash sanasi (shu kun ham kiradi)</span>
            <input
              type="date"
              min={minDate}
              value={until}
              onChange={(event) => setUntil(event.target.value)}
              className="input input-sm mt-2 w-full"
              required
            />
          </label>

          <div className="rounded-field bg-base-200/60 p-3 text-xs">
            Yangi narx:{' '}
            <span className="font-extrabold text-primary">{formatSum(newPrice)}</span>{' '}
            <span className="text-base-content/40 line-through">{formatSum(product.price)}</span>
            {!valid && <p className="mt-1 text-error">Foiz 1 dan 90 gacha butun son bo'lsin</p>}
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-base-300/70 p-4">
          <button type="button" onClick={onClose} disabled={saving} className="btn btn-ghost btn-sm">
            Bekor qilish
          </button>
          <button type="submit" disabled={!valid || saving} className="btn btn-primary btn-sm">
            {saving ? <span className="loading loading-spinner loading-xs" /> : 'Saqlash'}
          </button>
        </div>
      </form>
      <button type="button" className="modal-backdrop" onClick={onClose} aria-label="Yopish" />
    </div>,
    document.body,
  )
}
