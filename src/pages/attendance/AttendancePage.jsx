import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { FiCamera, FiCheckCircle, FiClock, FiEdit2, FiUserCheck, FiUserX, FiUsers } from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import FaceEnrollModal from '@/components/attendance/FaceEnrollModal'
import ChecksModal from '@/components/attendance/ChecksModal'
import ManualModal from '@/components/attendance/ManualModal'
import BranchFilter from '@/components/dashboard/BranchFilter'
import {
  fetchAttendance,
  removeAttendanceRecord,
  saveAttendanceRecord,
  selectAttendance,
  selectAttendanceState,
} from '@/features/attendance/attendanceSlice'
import { fetchSettings, selectSettings } from '@/features/settings/settingsSlice'
import {
  fetchDirectory,
  selectBranches,
  selectWorkers,
  selectWorkersState,
  updateWorker,
} from '@/features/workers/workersSlice'
import useRoles from '@/hooks/useRoles'
import { matchesBranch } from '@/utils/analytics'
import { atTime, getAttendanceState } from '@/utils/attendance'
import { formatDate, formatTime } from '@/utils/formatters'
import { summarizeChecks } from '@/utils/presence'
import { dateKey, isScheduledOn } from '@/utils/schedule'

// "Nazorat" cell: how many presence checks passed or were missed; opens the full list.
function PresenceCell({ record, onOpen }) {
  const summary = summarizeChecks(record)
  if (!record || summary.checks.length === 0) return <span className="text-base-content/35">—</span>

  return (
    <button type="button" onClick={onOpen} className="flex items-center gap-1.5 font-bold hover:underline">
      <span className="text-success">{summary.passed} ✓</span>
      <span className={summary.missed ? 'text-error' : 'text-base-content/35'}>{summary.missed} ✗</span>
      {summary.locks > 0 && <span className="rounded-full bg-warning/20 px-1.5 py-0.5 text-[10px] text-warning-content">qulf {summary.locks}</span>}
    </button>
  )
}

const METHOD_LABEL = { face: 'Yuz', manual: "Qo'lda" }

export default function AttendancePage() {
  const dispatch = useDispatch()
  const workers = useSelector(selectWorkers)
  const branches = useSelector(selectBranches)
  const attendance = useSelector(selectAttendance)
  const { saving: attendanceSaving } = useSelector(selectAttendanceState)
  const { saving: workerSaving } = useSelector(selectWorkersState)
  const settings = useSelector(selectSettings)
  const { label: roleLabel } = useRoles()

  const [now] = useState(() => new Date())
  const [todayValue] = useState(() => dateKey(new Date()))
  const [dateValue, setDateValue] = useState(todayValue)
  const [branchValue, setBranchValue] = useState('all')
  const [faceWorker, setFaceWorker] = useState(null)
  const [manual, setManual] = useState(null)
  const [checksOf, setChecksOf] = useState(null)

  const monthValue = dateValue.slice(0, 7)

  useEffect(() => {
    dispatch(fetchDirectory())
    dispatch(fetchSettings())
  }, [dispatch])

  useEffect(() => {
    dispatch(fetchAttendance(monthValue))
  }, [dispatch, monthValue])

  const rows = useMemo(() => {
    const recordOf = (worker) =>
      attendance.find((entry) => entry.workerId === worker.id && entry.date === dateValue)

    return workers
      .filter((worker) => worker.role !== 'owner' && matchesBranch(worker, branchValue))
      .filter((worker) => worker.status === 'active' || recordOf(worker))
      .map((worker) => {
        const record = recordOf(worker)
        return {
          worker,
          record,
          scheduled: isScheduledOn(worker, dateValue),
          state: getAttendanceState({ worker, record, dateValue, todayValue, settings, now }),
        }
      })
      .sort(
        (a, b) =>
          Number(a.worker.branchId) - Number(b.worker.branchId) ||
          a.worker.role.localeCompare(b.worker.role) ||
          a.worker.fullName.localeCompare(b.worker.fullName),
      )
  }, [workers, attendance, branchValue, dateValue, todayValue, settings, now])

  const summary = useMemo(() => {
    const count = (key) => rows.filter((row) => row.state.key === key).length
    return {
      expected: rows.filter((row) => row.scheduled).length,
      came: count('present') + count('late'),
      late: count('late'),
      absent: count('absent'),
      working: rows.filter((row) => row.record && !row.record.leftAt).length,
      faces: workers.filter((w) => w.role !== 'owner' && w.status === 'active' && Array.isArray(w.faceDescriptor)).length,
      activeWorkers: workers.filter((w) => w.role !== 'owner' && w.status === 'active').length,
    }
  }, [rows, workers])

  const branchName = (id) => branches.find((b) => String(b.id) === String(id))?.name || '—'

  const saveFace = async (descriptor) => {
    const result = await dispatch(updateWorker({ id: faceWorker.id, changes: { faceDescriptor: descriptor } }))
    if (updateWorker.fulfilled.match(result)) {
      toast.success(`${faceWorker.fullName}: yuz ro'yxatga olindi`)
      setFaceWorker(null)
    } else {
      toast.error(result.payload || "Saqlab bo'lmadi")
    }
  }

  const clearFace = async () => {
    const result = await dispatch(updateWorker({ id: faceWorker.id, changes: { faceDescriptor: null } }))
    if (updateWorker.fulfilled.match(result)) {
      toast.success(`${faceWorker.fullName}: yuz o'chirildi`)
      setFaceWorker(null)
    } else {
      toast.error(result.payload || "O'chirib bo'lmadi")
    }
  }

  const saveManual = async ({ arrived, left }) => {
    const { worker, record } = manual
    const result = await dispatch(
      saveAttendanceRecord({
        id: record?.id,
        workerId: worker.id,
        branchId: worker.branchId,
        date: dateValue,
        arrivedAt: atTime(dateValue, arrived).toISOString(),
        leftAt: left ? atTime(dateValue, left).toISOString() : null,
      }),
    )
    if (saveAttendanceRecord.fulfilled.match(result)) {
      toast.success(`${worker.fullName}: davomat saqlandi`)
      setManual(null)
    } else {
      toast.error(result.payload || "Saqlab bo'lmadi")
    }
  }

  const removeManual = async () => {
    const result = await dispatch(removeAttendanceRecord(manual.record.id))
    if (removeAttendanceRecord.fulfilled.match(result)) {
      toast.success(`${manual.worker.fullName}: kelmadi deb belgilandi`)
      setManual(null)
    } else {
      toast.error(result.payload || "Olib tashlab bo'lmadi")
    }
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Xodimlar"
        title="Davomat"
        subtitle={`Kim qachon keldi va ketdi. Xodim Cashier yoki Cooker'da «Ishni boshlash» bosib yuzini tasdiqlaganda davomat avtomatik yoziladi, ish davomida kamera yuzni vaqti-vaqti bilan tekshiradi. ${settings.shiftStartTime} dan ${settings.lateGraceMin} daqiqadan keyin kelsa "kech keldi".`}
        actions={<BranchFilter branches={branches} value={branchValue} onChange={setBranchValue} />}
      />

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="date"
          value={dateValue}
          max={todayValue}
          onChange={(event) => event.target.value && setDateValue(event.target.value)}
          className="input input-sm border-base-300 bg-base-100 text-xs font-bold"
        />
        {dateValue !== todayValue && (
          <button type="button" onClick={() => setDateValue(todayValue)} className="btn btn-ghost btn-sm border-base-300 text-xs">
            Bugun
          </button>
        )}
        <span className="text-xs font-semibold text-base-content/50">{formatDate(dateValue)}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Ishlashi kerak" value={`${summary.expected} ta`} hint="Jadval bo'yicha shu kun" icon={FiUsers} />
        <StatCard label="Keldi" value={`${summary.came} ta`} icon={FiUserCheck} />
        <StatCard label="Kech keldi" value={`${summary.late} ta`} icon={FiClock} />
        <StatCard label="Kelmadi" value={`${summary.absent} ta`} icon={FiUserX} danger={summary.absent > 0} />
        <StatCard
          label="Yuz ro'yxatda"
          value={`${summary.faces} / ${summary.activeWorkers}`}
          hint={dateValue === todayValue ? `Hozir ishda: ${summary.working}` : 'Xodimlar'}
          icon={FiCheckCircle}
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={FiUsers} title="Xodim topilmadi" description="Tanlangan filialda faol xodim yo'q." />
      ) : (
        <section className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                  <th>Xodim</th>
                  <th>Filial</th>
                  <th>Keldi</th>
                  <th>Ketdi</th>
                  <th>Holat</th>
                  <th>Usul</th>
                  <th>Nazorat</th>
                  <th>Yuz</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map(({ worker, record, state }) => (
                  <tr key={worker.id}>
                    <td className="whitespace-nowrap text-xs">
                      <span className="font-bold">{worker.fullName}</span>
                      <span className="block text-[10px] text-base-content/45">{roleLabel(worker.role)}</span>
                    </td>
                    <td className="whitespace-nowrap text-xs">{branchName(worker.branchId)}</td>
                    <td className="whitespace-nowrap text-xs font-bold">{record ? formatTime(record.arrivedAt) : '—'}</td>
                    <td className="whitespace-nowrap text-xs font-bold">
                      {record?.leftAt ? formatTime(record.leftAt) : record && dateValue === todayValue ? <span className="font-semibold text-success">ishda</span> : '—'}
                    </td>
                    <td>
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${state.className}`}>{state.label}</span>
                    </td>
                    <td className="text-xs text-base-content/55">{record ? METHOD_LABEL[record.method] || '—' : '—'}</td>
                    <td className="whitespace-nowrap text-xs">
                      <PresenceCell record={record} onOpen={() => setChecksOf({ worker, record })} />
                    </td>
                    <td>
                      <span className={`text-[11px] font-bold ${Array.isArray(worker.faceDescriptor) ? 'text-success' : 'text-base-content/35'}`}>
                        {Array.isArray(worker.faceDescriptor) ? "Ro'yxatda" : "Yo'q"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap text-right">
                      <button type="button" onClick={() => setFaceWorker(worker)} className="btn btn-ghost btn-xs gap-1.5" title="Yuzni ro'yxatga olish">
                        <FiCamera className="size-3.5" />
                        {Array.isArray(worker.faceDescriptor) ? 'Yangilash' : "Yuz qo'shish"}
                      </button>
                      <button
                        type="button"
                        disabled={state.key === 'future'}
                        onClick={() => setManual({ worker, record })}
                        className="btn btn-ghost btn-xs btn-square"
                        aria-label="Qo'lda belgilash"
                        title="Qo'lda belgilash"
                      >
                        <FiEdit2 className="size-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {checksOf && (
        <ChecksModal worker={checksOf.worker} record={checksOf.record} dateValue={dateValue} onClose={() => setChecksOf(null)} />
      )}

      {faceWorker && (
        <FaceEnrollModal
          worker={workers.find((w) => w.id === faceWorker.id) || faceWorker}
          saving={workerSaving}
          onClose={() => setFaceWorker(null)}
          onSave={saveFace}
          onClear={clearFace}
        />
      )}

      {manual && (
        <ManualModal
          worker={manual.worker}
          record={manual.record}
          dateValue={dateValue}
          shiftStartTime={settings.shiftStartTime}
          saving={attendanceSaving}
          onClose={() => setManual(null)}
          onSave={saveManual}
          onRemove={removeManual}
        />
      )}
    </div>
  )
}
