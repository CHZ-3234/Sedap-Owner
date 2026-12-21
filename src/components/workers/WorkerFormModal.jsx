import { createPortal } from 'react-dom'
import { useState } from 'react'
import { scheduleLabels, dateKey } from '@/utils/schedule'
import {
  FiCheck,
  FiEdit2,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
  FiMapPin,
  FiPhone,
  FiUser,
  FiUserPlus,
  FiX,
} from 'react-icons/fi'

const emptyForm = {
  fullName: '',
  phone: '+998',
  email: '',
  password: '',
  role: 'cashier',
  branchId: '',
  salary: '',
  schedule: 'daily',
  shiftStartDate: '',
}

function generatePassword() {
  const letters = 'abcdefghjkmnpqrstuvwxyz'
  const digits = '23456789'
  const pick = (source) => source[Math.floor(Math.random() * source.length)]
  let value = 'sedap'
  for (let index = 0; index < 4; index += 1) value += pick(letters)
  for (let index = 0; index < 2; index += 1) value += pick(digits)
  return value
}

// `worker` given -> edit mode (no password field, status can change).
export default function WorkerFormModal({
  worker = null,
  roles,
  branches,
  saving,
  onClose,
  onSubmit,
}) {
  const editing = Boolean(worker)
  // The owner account keeps its role, status and "all branches" scope.
  const isOwner = worker?.role === 'owner'

  const [form, setForm] = useState(() =>
    editing
      ? {
          fullName: worker.fullName || '',
          phone: worker.phone || '+998',
          email: worker.email || '',
          password: '',
          role: worker.role,
          branchId: worker.branchId != null ? String(worker.branchId) : '',
          status: worker.status || 'active',
          salary: worker.salary ? String(worker.salary) : '',
          schedule: worker.schedule || 'daily',
          shiftStartDate: worker.shiftStartDate || '',
        }
      : {
          ...emptyForm,
          shiftStartDate: dateKey(new Date()),
          branchId: branches[0] ? String(branches[0].id) : '',
        },
  )
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState(null)

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormError(null)
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const handleClose = () => {
    if (saving) return
    onClose()
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const fullName = form.fullName.trim().replace(/\s+/g, ' ')
    const phone = form.phone.trim()
    const email = form.email.trim().toLowerCase()

    if (fullName.split(' ').length < 2) {
      setFormError("To'liq ism va familiyani kiriting.")
      return
    }

    if (!/^\+998\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
      setFormError("Telefon raqami +998XXXXXXXXX ko'rinishida bo'lishi kerak.")
      return
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFormError("Email manzili noto'g'ri.")
      return
    }

    if (!editing && form.password.length < 6) {
      setFormError("Parol kamida 6 belgidan iborat bo'lishi kerak.")
      return
    }

    if (!isOwner && !form.branchId) {
      setFormError('Filialni tanlang.')
      return
    }

    const salary = Number(form.salary)
    if (!isOwner && (!Number.isFinite(salary) || salary < 0 || salary > 100000000)) {
      setFormError("Oylik 0 dan 100 000 000 so'mgacha bo'lishi kerak.")
      return
    }
    if (!isOwner && form.schedule === '2/2' && !form.shiftStartDate) {
      setFormError("2/2 jadval uchun smena boshlanadigan sanani tanlang.")
      return
    }
    const pay = isOwner
      ? {}
      : {
          salary,
          schedule: form.schedule,
          shiftStartDate: form.schedule === '2/2' ? form.shiftStartDate : null,
        }

    if (editing) {
      onSubmit(
        isOwner
          ? { fullName, phone, email }
          : {
              fullName,
              phone,
              email,
              role: form.role,
              branchId: Number(form.branchId),
              status: form.status,
              ...pay,
            },
      )
      return
    }

    onSubmit({
      fullName,
      phone,
      email,
      password: form.password,
      role: form.role,
      branchId: Number(form.branchId),
      ...pay,
    })
  }

  // Portal to <body> so the backdrop covers the whole screen, sidebar included.
  return createPortal(
    <div className="modal modal-open z-50">
      <div className="modal-box max-w-2xl p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              {editing ? (
                <FiEdit2 className="size-5" />
              ) : (
                <FiUserPlus className="size-5" />
              )}
            </span>
            <div>
              <h2 className="text-base font-extrabold">
                {editing ? 'Xodimni tahrirlash' : 'Yangi xodim'}
              </h2>
              <p className="mt-0.5 text-xs text-base-content/50">
                {editing
                  ? worker.fullName
                  : "Xodim ma'lumotlari va filialini belgilang"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="btn btn-square btn-ghost btn-sm"
            aria-label="Yopish"
          >
            <FiX className="size-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 p-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="worker-name" className="field-label">
                To'liq ism
              </label>
              <label className="input flex w-full items-center gap-2.5">
                <FiUser className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="worker-name"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Masalan: Aziza Karimova"
                  className="grow text-sm"
                  required
                />
              </label>
            </div>

            <div>
              <label htmlFor="worker-phone" className="field-label">
                Telefon
              </label>
              <label className="input flex w-full items-center gap-2.5">
                <FiPhone className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="worker-phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+998901234567"
                  inputMode="tel"
                  className="grow text-sm"
                  required
                />
              </label>
            </div>

            <div>
              <label htmlFor="worker-email" className="field-label">
                Email
              </label>
              <label className="input flex w-full items-center gap-2.5">
                <FiMail className="size-4 shrink-0 text-base-content/35" />
                <input
                  id="worker-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="xodim@sedap.uz"
                  autoComplete="off"
                  className="grow text-sm"
                  required
                />
              </label>
            </div>

            {!editing && (
              <div>
                <label htmlFor="worker-password" className="field-label">
                  Parol
                </label>
                <label className="input flex w-full items-center gap-2.5 pr-1">
                  <FiLock className="size-4 shrink-0 text-base-content/35" />
                  <input
                    id="worker-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Kamida 6 belgi"
                    autoComplete="new-password"
                    className="grow text-sm"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="btn btn-circle btn-ghost btn-xs text-base-content/40"
                    aria-label={
                      showPassword ? 'Parolni yashirish' : "Parolni ko'rsatish"
                    }
                  >
                    {showPassword ? (
                      <FiEyeOff className="size-3.5" />
                    ) : (
                      <FiEye className="size-3.5" />
                    )}
                  </button>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForm((previous) => ({
                      ...previous,
                      password: generatePassword(),
                    }))
                    setShowPassword(true)
                    setFormError(null)
                  }}
                  className="mt-1.5 text-[10px] font-bold text-primary hover:underline"
                >
                  Tasodifiy parol yaratish
                </button>
              </div>
            )}

            <div>
              <label htmlFor="worker-role" className="field-label">
                Lavozim
              </label>
              <select
                id="worker-role"
                name="role"
                value={form.role}
                onChange={handleChange}
                className="select w-full border-base-300 text-sm font-semibold"
                disabled={isOwner}
                required
              >
                {isOwner && <option value="owner">Owner</option>}
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>

            {editing && (
              <div>
                <label htmlFor="worker-status" className="field-label">
                  Holat
                </label>
                <select
                  id="worker-status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                  className="select w-full border-base-300 text-sm font-semibold"
                  disabled={isOwner}
                >
                  <option value="active">Faol</option>
                  <option value="inactive">Faol emas</option>
                </select>
              </div>
            )}

            {!isOwner && (
              <div className="sm:col-span-2">
                <label htmlFor="worker-branch" className="field-label">
                  Filial
                </label>
                <div className="relative">
                  <FiMapPin className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-base-content/35" />
                  <select
                    id="worker-branch"
                    name="branchId"
                    value={form.branchId}
                    onChange={handleChange}
                    className="select w-full border-base-300 pl-9 text-sm font-semibold"
                    required
                  >
                    <option value="" disabled>
                      Filialni tanlang
                    </option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>
                        {branch.name} ({branch.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {!isOwner && (
              <>
                <div>
                  <label htmlFor="worker-salary" className="field-label">
                    Oylik (so'm)
                  </label>
                  <input
                    id="worker-salary"
                    name="salary"
                    type="number"
                    min="0"
                    step="50000"
                    value={form.salary}
                    onChange={handleChange}
                    placeholder="Masalan: 4500000"
                    className="input w-full text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="worker-schedule" className="field-label">
                    Ish jadvali
                  </label>
                  <select
                    id="worker-schedule"
                    name="schedule"
                    value={form.schedule}
                    onChange={handleChange}
                    className="select w-full border-base-300 text-sm font-semibold"
                  >
                    {Object.entries(scheduleLabels).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                {form.schedule === '2/2' && (
                  <div className="sm:col-span-2">
                    <label htmlFor="worker-shift-start" className="field-label">
                      Smena boshlanadigan sana (shu kundan 2 kun ish, 2 kun dam)
                    </label>
                    <input
                      id="worker-shift-start"
                      name="shiftStartDate"
                      type="date"
                      value={form.shiftStartDate}
                      onChange={handleChange}
                      className="input w-full text-sm"
                    />
                  </div>
                )}
              </>
            )}

            {formError && (
              <div
                role="alert"
                className="rounded-field border border-error/20 bg-error/10 px-3 py-2.5 text-xs font-semibold text-error sm:col-span-2"
              >
                {formError}
              </div>
            )}

            <div className="flex items-center gap-2 rounded-field bg-base-200/60 px-3 py-2.5 text-[11px] leading-relaxed text-base-content/50 sm:col-span-2">
              <FiCheck className="size-3.5 shrink-0 text-success" />
              {editing
                ? isOwner
                  ? "Owner hisobining roli va holati o'zgarmaydi. Parol bu yerda o'zgarmaydi."
                  : "Parol o'zgarmaydi. Filial almashsa, xodim yangi filial paneliga kiradi."
                : "Yangi xodim darhol faol bo'ladi va tanlangan filialga biriktiriladi."}
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 border-t border-base-300/70 p-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              disabled={saving}
              className="btn btn-ghost btn-sm"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn btn-primary btn-sm gap-2"
            >
              {saving ? (
                <>
                  <span className="loading loading-spinner loading-xs" />
                  Saqlanmoqda...
                </>
              ) : (
                <>
                  {editing ? (
                    <FiCheck className="size-3.5" />
                  ) : (
                    <FiUserPlus className="size-3.5" />
                  )}
                  {editing ? 'Saqlash' : "Xodim qo'shish"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <button
        type="button"
        aria-label="Modalni yopish"
        onClick={handleClose}
        className="modal-backdrop"
      />
    </div>,
    document.body,
  )
}
