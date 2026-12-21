import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import {
  FiAlertTriangle,
  FiBriefcase,
  FiCheckCircle,
  FiEdit2,
  FiFilter,
  FiLock,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiUser,
  FiUserPlus,
  FiUsers,
  FiX,
} from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import DeleteWorkerDialog from '@/components/workers/DeleteWorkerDialog'
import RolesModal from '@/components/workers/RolesModal'
import WorkerFormModal from '@/components/workers/WorkerFormModal'
import { selectUser } from '@/features/auth/authSlice'
import {
  clearWorkersError,
  createWorker,
  deleteWorker,
  fetchDirectory,
  selectBranches,
  selectLiveWorkers,
  selectWorkersState,
  updateWorker,
} from '@/features/workers/workersSlice'
import useRoles from '@/hooks/useRoles'
import { formatDate, getInitials } from '@/utils/formatters'
import { workerStatusMeta } from '@/utils/workers'

const roleOrder = ['owner', 'manager', 'cashier', 'cooker', 'courier']

export default function WorkersPage() {
  const dispatch = useDispatch()
  const currentUser = useSelector(selectUser)
  const workers = useSelector(selectLiveWorkers)
  const branches = useSelector(selectBranches)
  const { status, saving, deletingId, error } = useSelector(selectWorkersState)

  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('all')
  const [branchFilter, setBranchFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editingWorker, setEditingWorker] = useState(null)
  const [rolesOpen, setRolesOpen] = useState(false)
  const { roles, assignable, label: roleLabel, style: roleStyleOf } = useRoles()
  const [pendingDelete, setPendingDelete] = useState(null)

  const loading = status === 'loading'

  useEffect(() => {
    if (status === 'idle') dispatch(fetchDirectory())
  }, [dispatch, status])

  const branchNames = useMemo(
    () =>
      Object.fromEntries(
        branches.map((branch) => [String(branch.id), branch.name]),
      ),
    [branches],
  )

  const stats = useMemo(() => {
    const active = workers.filter((worker) => worker.status === 'active')
    return [
      {
        label: 'Jami xodimlar',
        value: workers.length,
        hint: `${active.length} ta faol`,
        icon: FiUsers,
        tone: 'bg-primary/10 text-primary',
      },
      {
        label: 'Menejerlar',
        value: workers.filter((worker) => worker.role === 'manager').length,
        hint: 'Filial boshqaruvi',
        icon: FiBriefcase,
        tone: 'bg-info/10 text-info',
      },
      {
        label: 'Kassirlar',
        value: workers.filter((worker) => worker.role === 'cashier').length,
        hint: 'Sotuv va to\'lov',
        icon: FiUser,
        tone: 'bg-success/10 text-success',
      },
      {
        label: 'Oshpaz va kuryer',
        value: workers.filter(
          (worker) => worker.role === 'cooker' || worker.role === 'courier',
        ).length,
        hint: 'Oshxona va yetkazish',
        icon: FiCheckCircle,
        tone: 'bg-warning/15 text-warning',
      },
    ]
  }, [workers])

  const visibleWorkers = useMemo(() => {
    const needle = query.trim().toLowerCase()

    return workers
      .filter((worker) => {
        if (roleFilter !== 'all' && worker.role !== roleFilter) return false
        if (
          branchFilter !== 'all' &&
          String(worker.branchId) !== String(branchFilter)
        ) {
          return false
        }

        if (!needle) return true

        return [worker.fullName, worker.email, worker.phone]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(needle))
      })
      .sort((a, b) => {
        // Built-in roles first in a fixed order, custom roles after them.
        const rank = (role) =>
          roleOrder.includes(role) ? roleOrder.indexOf(role) : roleOrder.length
        const orderA = rank(a.role)
        const orderB = rank(b.role)
        if (orderA !== orderB) return orderA - orderB
        return String(a.fullName).localeCompare(String(b.fullName))
      })
  }, [workers, query, roleFilter, branchFilter])

  const handleCreate = async (payload) => {
    try {
      await dispatch(createWorker(payload)).unwrap()
      toast.success("Yangi xodim qo'shildi")
      setFormOpen(false)
    } catch (message) {
      toast.error(message)
    }
  }

  const handleUpdate = async (changes) => {
    try {
      await dispatch(updateWorker({ id: editingWorker.id, changes })).unwrap()
      toast.success("Xodim ma'lumotlari saqlandi")
      setEditingWorker(null)
    } catch (message) {
      toast.error(message)
    }
  }

  const handleDelete = async () => {
    if (!pendingDelete) return

    try {
      await dispatch(deleteWorker(pendingDelete.id)).unwrap()
      toast.success("Xodim o'chirildi")
      setPendingDelete(null)
    } catch (message) {
      toast.error(message)
    }
  }

  const handleRefresh = async () => {
    const result = await dispatch(fetchDirectory())

    if (fetchDirectory.fulfilled.match(result)) {
      toast.success("Xodimlar ro'yxati yangilandi")
    } else {
      toast.error(result.payload || "Ma'lumotlarni yangilab bo'lmadi")
    }
  }

  const filtersActive =
    query.trim() !== '' || roleFilter !== 'all' || branchFilter !== 'all'

  const resetFilters = () => {
    setQuery('')
    setRoleFilter('all')
    setBranchFilter('all')
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Jamoa"
        title="Xodimlar"
        subtitle="Yangi xodim yarating, filialga biriktiring yoki kerak bo'lsa o'chiring."
        actions={
          <>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="btn btn-sm gap-2 border border-base-300 bg-base-100"
            >
              <FiRefreshCw
                className={`size-3.5 ${loading ? 'animate-spin' : ''}`}
              />
              Yangilash
            </button>
            <button
              type="button"
              onClick={() => setRolesOpen(true)}
              className="btn btn-sm gap-2 border border-base-300 bg-base-100"
            >
              <FiBriefcase className="size-3.5" />
              Rollar
            </button>
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="btn btn-primary btn-sm gap-2"
            >
              <FiUserPlus className="size-3.5" />
              Yangi xodim
            </button>
          </>
        }
      />

      {error && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-field border border-error/20 bg-error/10 px-4 py-3 text-xs font-semibold text-error sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="inline-flex items-start gap-2">
            <FiAlertTriangle className="mt-0.5 size-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={() => dispatch(clearWorkersError())}
            className="btn btn-ghost btn-xs w-fit text-error"
          >
            <FiX className="size-3" />
            Yopish
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ label, value, hint, icon: Icon, tone }) => (
          <div key={label} className="surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-base-content/45">{label}</p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight">
                  {value}
                  <span className="ml-1 text-xs font-bold text-base-content/35">
                    ta
                  </span>
                </p>
                <p className="mt-1 text-[11px] font-medium text-base-content/40">
                  {hint}
                </p>
              </div>
              <span
                className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}
              >
                <Icon className="size-4" />
              </span>
            </div>
          </div>
        ))}
      </div>

      <section className="surface overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-base-300/70 p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-xs">
            <FiSearch className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-base-content/40" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Ism, email yoki telefon..."
              className="input input-sm w-full border-base-300 bg-base-100 pl-9 text-xs"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <FiFilter className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-base-content/40" />
              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                aria-label="Lavozim bo'yicha filtr"
                className="select select-sm w-full border-base-300 bg-base-100 pl-9 text-xs font-bold sm:w-auto"
              >
                <option value="all">Barcha lavozimlar</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.label}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={branchFilter}
              onChange={(event) => setBranchFilter(event.target.value)}
              aria-label="Filial bo'yicha filtr"
              className="select select-sm w-full border-base-300 bg-base-100 text-xs font-bold sm:w-auto"
            >
              <option value="all">Barcha filiallar</option>
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>

            {filtersActive && (
              <button
                type="button"
                onClick={resetFilters}
                className="btn btn-ghost btn-sm gap-1.5 text-xs"
              >
                <FiX className="size-3.5" />
                Tozalash
              </button>
            )}
          </div>
        </div>

        {visibleWorkers.length > 0 ? (
          <div className="overflow-x-auto">
            <div className="min-w-[880px]">
              <div className="grid grid-cols-[1.6fr_1.1fr_0.9fr_0.9fr_0.8fr_0.75fr] gap-3 border-b border-base-300/70 bg-base-200/50 px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-base-content/40">
                <span>Xodim</span>
                <span>Aloqa</span>
                <span>Lavozim</span>
                <span>Filial</span>
                <span>Holat</span>
                <span className="text-right">Amal</span>
              </div>

              {visibleWorkers.map((worker) => {
                const roleStyle = roleStyleOf(worker.role)
                const statusMeta =
                  workerStatusMeta[worker.status] || workerStatusMeta.inactive
                const isSelf = String(worker.id) === String(currentUser?.id)
                const canDelete = worker.role !== 'owner'
                const deleting = String(deletingId) === String(worker.id)

                return (
                  <div
                    key={worker.id}
                    className="data-row grid-cols-[1.6fr_1.1fr_0.9fr_0.9fr_0.8fr_0.75fr]"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="avatar avatar-placeholder shrink-0">
                        <div className="w-8 rounded-full bg-base-200 text-base-content/60">
                          <span className="text-[10px] font-extrabold">
                            {getInitials(worker.fullName)}
                          </span>
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 truncate text-xs font-extrabold">
                          {worker.fullName}
                          {isSelf && (
                            <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-primary">
                              Siz
                            </span>
                          )}
                        </p>
                        <p className="truncate text-[10px] font-semibold text-base-content/40">
                          {worker.email}
                        </p>
                      </div>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold">
                        {worker.phone || '—'}
                      </p>
                      <p className="text-[10px] font-semibold text-base-content/40">
                        {formatDate(worker.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`w-fit rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${roleStyle}`}
                    >
                      {roleLabel(worker.role)}
                    </span>

                    <p className="truncate text-xs font-semibold text-base-content/60">
                      {worker.branchId
                        ? branchNames[String(worker.branchId)] ||
                          `Filial ${worker.branchId}`
                        : 'Barcha filiallar'}
                    </p>

                    <span
                      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider ${statusMeta.className}`}
                    >
                      <span
                        className={`size-1.5 rounded-full ${statusMeta.dot}`}
                      />
                      {statusMeta.label}
                    </span>

                    <div className="flex justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingWorker(worker)}
                        aria-label={`${worker.fullName}ni tahrirlash`}
                        title="Tahrirlash"
                        className="btn btn-ghost btn-xs hover:bg-base-200"
                      >
                        <FiEdit2 className="size-3.5" />
                      </button>
                      {canDelete ? (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(worker)}
                          disabled={deleting}
                          aria-label={`${worker.fullName}ni o'chirish`}
                          className="btn btn-ghost btn-xs gap-1 text-error hover:bg-error/10"
                        >
                          {deleting ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            <FiTrash2 className="size-3.5" />
                          )}
                        </button>
                      ) : (
                        <span
                          title="Owner hisobini o'chirib bo'lmaydi"
                          className="inline-flex items-center gap-1 rounded-full bg-base-200/80 px-2 py-1 text-[9px] font-bold text-base-content/40"
                        >
                          <FiLock className="size-3" />
                          Owner
                        </span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ) : (
          <EmptyState
            icon={FiUsers}
            title="Xodim topilmadi"
            description={
              filtersActive
                ? "Filtr shartlariga mos xodim yo'q. Filtrlarni tozalab ko'ring."
                : "Hozircha xodimlar yo'q. Yangi xodim qo'shing."
            }
            action={
              filtersActive ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn btn-sm border border-base-300 bg-base-100"
                >
                  Filtrlarni tozalash
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setFormOpen(true)}
                  className="btn btn-primary btn-sm gap-2"
                >
                  <FiPlus className="size-3.5" />
                  Yangi xodim
                </button>
              )
            }
          />
        )}

        <div className="flex flex-col gap-2 border-t border-base-300/70 px-4 py-3 text-[10px] font-semibold text-base-content/40 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {visibleWorkers.length} ta xodim ko'rsatilmoqda
            {filtersActive ? ` (${workers.length} tadan)` : ''}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <FiCheckCircle className="size-3 text-success" />
            O'zgarishlar serverga saqlanadi
          </span>
        </div>
      </section>

      {formOpen && (
        <WorkerFormModal
          roles={assignable}
          branches={branches}
          saving={saving}
          onClose={() => setFormOpen(false)}
          onSubmit={handleCreate}
        />
      )}

      {editingWorker && (
        <WorkerFormModal
          key={editingWorker.id}
          worker={editingWorker}
          roles={assignable}
          branches={branches}
          saving={saving}
          onClose={() => setEditingWorker(null)}
          onSubmit={handleUpdate}
        />
      )}

      {rolesOpen && <RolesModal onClose={() => setRolesOpen(false)} />}

      <DeleteWorkerDialog
        worker={pendingDelete}
        deleting={Boolean(deletingId)}
        onClose={() => {
          if (!deletingId) setPendingDelete(null)
        }}
        onConfirm={handleDelete}
      />
    </div>
  )
}
