import { createPortal } from 'react-dom'
import { FiAlertTriangle, FiTrash2, FiUser, FiX } from 'react-icons/fi'
import useRoles from '@/hooks/useRoles'

export default function DeleteWorkerDialog({
  worker,
  deleting,
  onClose,
  onConfirm,
}) {
  const { label: roleLabel } = useRoles()

  if (!worker) return null

  // Portal to <body> so the backdrop covers the whole screen, sidebar included.
  return createPortal(
    <div className="modal modal-open z-50">
      <div className="modal-box max-w-md p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-error/10 text-error">
              <FiAlertTriangle className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold">Xodimni o'chirish</h2>
              <p className="mt-0.5 text-xs text-base-content/50">
                Xodim ro'yxatdan olib tashlanadi
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="btn btn-square btn-ghost btn-sm"
            aria-label="Yopish"
          >
            <FiX className="size-4" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-3 rounded-field border border-base-300/70 bg-base-200/50 p-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-base-100 text-base-content/50">
              <FiUser className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold">
                {worker.fullName}
              </p>
              <p className="truncate text-xs text-base-content/50">
                {roleLabel(worker.role)} · {worker.email}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-base-content/60">
            <span className="font-bold text-base-content">
              {worker.fullName}
            </span>{' '}
            ro'yxatdan olib tashlanadi va u endi o'z paneliga kira olmaydi. Uning
            davomati, oyligi va buyurtmalari tarixi saqlanib qoladi. Davom etasizmi?
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-base-300/70 p-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={deleting}
            className="btn btn-ghost btn-sm"
          >
            Bekor qilish
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="btn btn-error btn-sm gap-2"
          >
            {deleting ? (
              <>
                <span className="loading loading-spinner loading-xs" />
                O'chirilmoqda...
              </>
            ) : (
              <>
                <FiTrash2 className="size-3.5" />
                Ha, o'chirish
              </>
            )}
          </button>
        </div>
      </div>

      <button
        type="button"
        aria-label="Modalni yopish"
        onClick={onClose}
        className="modal-backdrop"
      />
    </div>,
    document.body,
  )
}
