import { useState } from 'react'
import { createPortal } from 'react-dom'
import { FiCheck, FiEdit2, FiMapPin, FiPlus, FiX } from 'react-icons/fi'

// `branch` given -> edit mode, otherwise a new branch.
export default function BranchFormModal({ branch = null, saving, onClose, onSubmit }) {
  const editing = Boolean(branch)
  const [form, setForm] = useState({
    name: branch?.name || 'Sedap ',
    code: branch?.code || '',
    address: branch?.address || 'Toshkent, ',
    phone: branch?.phone || '+998 ',
    status: branch?.status || 'active',
  })
  const [error, setError] = useState(null)

  const change = (event) => {
    const { name, value } = event.target
    setError(null)
    setForm((previous) => ({
      ...previous,
      [name]: name === 'code' ? value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) : value,
    }))
  }

  const close = () => {
    if (!saving) onClose()
  }

  const submit = (event) => {
    event.preventDefault()
    const name = form.name.trim().replace(/\s+/g, ' ')
    const address = form.address.trim()
    const phone = form.phone.trim()

    if (name.length < 3) return setError('Filial nomini kiriting.')
    if (!/^[A-Z]{3}$/.test(form.code)) return setError('Kod 3 ta lotin harfidan iborat bo\'lsin (masalan, SRG).')
    if (address.length < 8) return setError("Manzilni to'liqroq yozing.")
    if (!/^\+998\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
      return setError("Telefon +998XXXXXXXXX ko'rinishida bo'lsin.")
    }

    onSubmit({
      name,
      code: form.code,
      address,
      phone,
      ...(editing ? { status: form.status } : {}),
    })
  }

  return createPortal(
    <div className="modal modal-open z-50">
      <form onSubmit={submit} className="modal-box max-w-lg p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              {editing ? <FiEdit2 className="size-5" /> : <FiMapPin className="size-5" />}
            </span>
            <div>
              <h2 className="text-base font-extrabold">
                {editing ? 'Filialni tahrirlash' : 'Yangi filial'}
              </h2>
              <p className="mt-0.5 text-xs text-base-content/50">
                {editing ? branch.name : "Filial ma'lumotlarini kiriting"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={close}
            className="btn btn-square btn-ghost btn-sm"
            aria-label="Yopish"
          >
            <FiX className="size-4" />
          </button>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-[1fr_7rem]">
          <label className="block">
            <span className="field-label">Nomi</span>
            <input
              name="name"
              value={form.name}
              onChange={change}
              className="input w-full"
              placeholder="Sedap Sergeli"
              required
            />
          </label>
          <label className="block">
            <span className="field-label">Kod</span>
            <input
              name="code"
              value={form.code}
              onChange={change}
              className="input w-full font-mono uppercase"
              placeholder="SRG"
              required
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="field-label">Manzil</span>
            <input
              name="address"
              value={form.address}
              onChange={change}
              className="input w-full"
              placeholder="Toshkent, Sergeli tumani, ..."
              required
            />
          </label>
          <label className="block">
            <span className="field-label">Telefon</span>
            <input
              name="phone"
              value={form.phone}
              onChange={change}
              inputMode="tel"
              className="input w-full"
              placeholder="+998 71 200 10 03"
              required
            />
          </label>
          {editing && (
            <label className="block">
              <span className="field-label">Holat</span>
              <select name="status" value={form.status} onChange={change} className="select w-full">
                <option value="active">Faol</option>
                <option value="inactive">Faol emas</option>
              </select>
            </label>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-field border border-error/20 bg-error/10 px-3 py-2.5 text-xs font-semibold text-error sm:col-span-2"
            >
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-base-300/70 p-4">
          <button type="button" onClick={close} disabled={saving} className="btn btn-ghost btn-sm">
            Bekor qilish
          </button>
          <button type="submit" disabled={saving} className="btn btn-primary btn-sm gap-1.5">
            {saving ? (
              <span className="loading loading-spinner loading-xs" />
            ) : editing ? (
              <FiCheck className="size-3.5" />
            ) : (
              <FiPlus className="size-3.5" />
            )}
            {editing ? 'Saqlash' : "Filial qo'shish"}
          </button>
        </div>
      </form>
      <button type="button" className="modal-backdrop" onClick={close} aria-label="Yopish" />
    </div>,
    document.body,
  )
}
