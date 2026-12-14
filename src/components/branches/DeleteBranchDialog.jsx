import { createPortal } from 'react-dom'
import { FiAlertTriangle, FiTrash2, FiX } from 'react-icons/fi'

export default function DeleteBranchDialog({ branch, staffCount, deleting, onClose, onConfirm }) {
  const blocked = staffCount > 0

  return createPortal(
    <div className="modal modal-open z-50">
      <div className="modal-box max-w-md p-0">
        <div className="flex items-start justify-between gap-3 border-b border-base-300/70 p-5">
          <div className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-error/10 text-error">
              <FiAlertTriangle className="size-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold">Filialni o'chirish</h2>
              <p className="mt-0.5 text-xs text-base-content/50">
                {branch.name} ({branch.code})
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

        <div className="space-y-3 p-5 text-sm leading-relaxed text-base-content/65">
          {blocked ? (
            <p className="rounded-field border border-error/20 bg-error/10 p-3 text-xs font-semibold text-error">
              Filialda {staffCount} ta xodim bor. Avval ularni boshqa filialga o'tkazing
              (Xodimlar → tahrirlash), keyin o'chiring.
            </p>
          ) : (
            <p>
              Filial ro'yxatdan butunlay o'chiriladi. Uning buyurtmalari tarix uchun qoladi va
              hisobotlarda <span className="font-bold">"O'chirilgan filial"</span> bo'lib ko'rinadi.
              Davom etasizmi?
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-base-300/70 p-4">
          <button type="button" onClick={onClose} disabled={deleting} className="btn btn-ghost btn-sm">
            {blocked ? 'Yopish' : 'Bekor qilish'}
          </button>
          {!blocked && (
            <button
              type="button"
              onClick={onConfirm}
              disabled={deleting}
              className="btn btn-error btn-sm gap-1.5"
            >
              {deleting ? (
                <span className="loading loading-spinner loading-xs" />
              ) : (
                <FiTrash2 className="size-3.5" />
              )}
              O'chirish
            </button>
          )}
        </div>
      </div>
      <button type="button" className="modal-backdrop" onClick={onClose} aria-label="Yopish" />
    </div>,
    document.body,
  )
}
