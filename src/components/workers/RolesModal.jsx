import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { FiBriefcase, FiLock, FiPlus, FiTrash2, FiX } from 'react-icons/fi'
import { createRole, deleteRole, selectRolesState } from '@/features/roles/rolesSlice'
import { selectLiveWorkers } from '@/features/workers/workersSlice'
import useRoles from '@/hooks/useRoles'

export default function RolesModal({ onClose }) {
  const dispatch = useDispatch()
  const { roles, style } = useRoles()
  const { saving } = useSelector(selectRolesState)
  const workers = useSelector(selectLiveWorkers)
  const [label, setLabel] = useState('')
  const [deletingId, setDeletingId] = useState(null)

  const countFor = (id) => workers.filter((worker) => worker.role === id).length

  const handleAdd = async (event) => {
    event.preventDefault()
    try {
      const role = await dispatch(createRole(label)).unwrap()
      toast.success(`"${role.label}" roli qo'shildi`)
      setLabel('')
    } catch (message) {
      toast.error(message)
    }
  }

  const handleDelete = async (role) => {
    setDeletingId(role.id)
    try {
      await dispatch(deleteRole(role)).unwrap()
      toast.success(`"${role.label}" roli o'chirildi`)
    } catch (message) {
      toast.error(message)
    } finally {
      setDeletingId(null)
    }
  }

  return createPortal(
    <div className="modal modal-open z-50">
      <div className="modal-box max-w-lg p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <FiBriefcase className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold">Rollar</h2>
              <p className="mt-0.5 text-xs text-base-content/50">
                Xodimlarga beriladigan lavozimlar
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-square btn-ghost btn-sm"
            aria-label="Yopish"
          >
            <FiX className="size-4" />
          </button>
        </div>

        <form onSubmit={handleAdd} className="flex gap-2 border-b border-base-300/70 p-5">
          <input
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Yangi rol, masalan: Ofitsiant"
            aria-label="Yangi rol nomi"
            className="input input-sm flex-1"
            maxLength={30}
          />
          <button
            type="submit"
            disabled={saving || label.trim().length < 2}
            className="btn btn-primary btn-sm gap-1.5"
          >
            {saving ? (
              <span className="loading loading-spinner loading-xs" />
            ) : (
              <FiPlus className="size-3.5" />
            )}
            Qo'shish
          </button>
        </form>

        <ul className="max-h-80 divide-y divide-base-300/60 overflow-y-auto px-5 py-2">
          {roles.map((role) => {
            const count = countFor(role.id)
            return (
              <li key={role.id} className="flex items-center justify-between gap-3 py-2.5">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${style(role.id)}`}
                  >
                    {role.label}
                  </span>
                  <span className="text-[11px] text-base-content/45">{count} ta xodim</span>
                </div>

                {role.system ? (
                  <span
                    title="Tizim roli: panellar shu rolga tayanadi"
                    className="inline-flex items-center gap-1 text-[10px] font-bold text-base-content/40"
                  >
                    <FiLock className="size-3" />
                    Tizim
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleDelete(role)}
                    disabled={deletingId === role.id}
                    aria-label={`${role.label} rolini o'chirish`}
                    title={count > 0 ? "Bu rolda xodim bor — o'chirib bo'lmaydi" : "O'chirish"}
                    className="btn btn-ghost btn-xs text-error hover:bg-error/10"
                  >
                    {deletingId === role.id ? (
                      <span className="loading loading-spinner loading-xs" />
                    ) : (
                      <FiTrash2 className="size-3.5" />
                    )}
                  </button>
                )}
              </li>
            )
          })}
        </ul>

        <p className="border-t border-base-300/70 px-5 py-3 text-[11px] text-base-content/45">
          Yangi rol faqat lavozim nomi: unga alohida panel ochilmaydi.
        </p>
      </div>
      <button type="button" className="modal-backdrop" onClick={onClose} aria-label="Yopish" />
    </div>,
    document.body,
  )
}
