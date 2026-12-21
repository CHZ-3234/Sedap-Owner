import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiChevronLeft,
  FiChevronRight,
  FiDollarSign,
  FiEdit2,
  FiUsers,
} from 'react-icons/fi'
import EmptyState from '@/components/common/EmptyState'
import PageHeader from '@/components/common/PageHeader'
import StatCard from '@/components/common/StatCard'
import BranchFilter from '@/components/dashboard/BranchFilter'
import AdjustModal from '@/components/payroll/AdjustModal'
import { fetchAttendance, selectAttendance } from '@/features/attendance/attendanceSlice'
import {
  fetchPayrolls,
  saveAdjustment,
  selectPayrollState,
  selectPayrolls,
} from '@/features/payroll/payrollSlice'
import { fetchSales, selectOrders } from '@/features/sales/salesSlice'
import { fetchSettings, selectSettings } from '@/features/settings/settingsSlice'
import { fetchDirectory, selectBranches, selectWorkers } from '@/features/workers/workersSlice'
import useRoles from '@/hooks/useRoles'
import { matchesBranch } from '@/utils/analytics'
import { MONTH_NAMES } from '@/utils/calendar'
import { formatSum } from '@/utils/formatters'
import { calcPayroll } from '@/utils/payroll'
import { monthKey } from '@/utils/schedule'

function shiftMonth(value, step) {
  const [year, month] = value.split('-').map(Number)
  return monthKey(new Date(year, month - 1 + step, 1))
}

const workTitle = {
  cook: 'Tayyorlagan buyurtmalari / norma (ishlagan kun x kunlik norma)',
  cashier: 'Qabul qilgan buyurtmalari / norma (ishlagan kun x kunlik norma)',
  branch: 'Filial buyurtmalari / filial normasi (rejadagi kun x kunlik norma)',
}

export default function PayrollPage() {
  const dispatch = useDispatch()
  const workers = useSelector(selectWorkers)
  const branches = useSelector(selectBranches)
  const orders = useSelector(selectOrders)
  const attendance = useSelector(selectAttendance)
  const payrolls = useSelector(selectPayrolls)
  const settings = useSelector(selectSettings)
  const { savingKey } = useSelector(selectPayrollState)
  const { label: roleLabel } = useRoles()

  const [now] = useState(() => new Date())
  const [currentMonth] = useState(() => monthKey(new Date()))
  const [month, setMonth] = useState(currentMonth)
  const [branchValue, setBranchValue] = useState('all')
  const [adjusting, setAdjusting] = useState(null)

  useEffect(() => {
    dispatch(fetchDirectory())
    dispatch(fetchSales())
    dispatch(fetchSettings())
    dispatch(fetchPayrolls())
  }, [dispatch])

  useEffect(() => {
    dispatch(fetchAttendance(month))
  }, [dispatch, month])

  const rows = useMemo(() => {
    return workers
      .filter((worker) => worker.role !== 'owner' && matchesBranch(worker, branchValue))
      .filter(
        (worker) =>
          worker.status === 'active' ||
          attendance.some((entry) => entry.workerId === worker.id),
      )
      .map((worker) => {
        const adjustment = payrolls.find((item) => item.workerId === worker.id && item.month === month)
        const pay = calcPayroll({
          worker,
          attendance,
          orders,
          settings,
          adjustment,
          monthValue: month,
          now,
        })
        return { worker, pay, adjustment }
      })
      .filter((row) => row.pay.plannedDays > 0 || row.pay.workedDays > 0)
      .sort(
        (a, b) =>
          Number(a.worker.branchId) - Number(b.worker.branchId) ||
          a.worker.role.localeCompare(b.worker.role) ||
          a.worker.fullName.localeCompare(b.worker.fullName),
      )
  }, [workers, branchValue, attendance, payrolls, orders, settings, month, now])

  const totals = useMemo(
    () => ({
      people: rows.length,
      earned: rows.reduce((sum, row) => sum + row.pay.earned, 0),
      penalty: rows.reduce((sum, row) => sum + row.pay.penalty, 0),
      net: rows.reduce((sum, row) => sum + row.pay.net, 0),
      unpaid: rows.filter((row) => !row.pay.paid).reduce((sum, row) => sum + row.pay.net, 0),
      paidCount: rows.filter((row) => row.pay.paid).length,
    }),
    [rows],
  )

  const branchName = (id) => branches.find((b) => String(b.id) === String(id))?.name || '—'
  const [year, monthIndex] = month.split('-').map(Number)
  const isCurrent = month === currentMonth

  const save = async (row, changes, message) => {
    const result = await dispatch(saveAdjustment({ workerId: row.worker.id, month, changes }))
    if (saveAdjustment.fulfilled.match(result)) {
      toast.success(message)
      return true
    }
    toast.error(result.payload || "Saqlab bo'lmadi")
    return false
  }

  return (
    <div className="animate-soft-rise space-y-5">
      <PageHeader
        eyebrow="Xodimlar"
        title="Oylik"
        subtitle="Oylik = oklad × davomat × (doimiy qism + ish qismi × ish natijasi) − jarima + bonus − avans. Faqat kelish emas, bajarilgan ish ham hisobga olinadi; foizlar va normalar Analitika sahifasida."
        actions={<BranchFilter branches={branches} value={branchValue} onChange={setBranchValue} />}
      />

      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setMonth(shiftMonth(month, -1))} aria-label="Oldingi oy" className="btn btn-ghost btn-sm btn-square border-base-300">
          <FiChevronLeft className="size-4" />
        </button>
        <h2 className="min-w-40 text-center text-lg font-extrabold">
          {MONTH_NAMES[monthIndex - 1]} {year}
        </h2>
        <button type="button" onClick={() => setMonth(shiftMonth(month, 1))} disabled={isCurrent} aria-label="Keyingi oy" className="btn btn-ghost btn-sm btn-square border-base-300">
          <FiChevronRight className="size-4" />
        </button>
        {!isCurrent && (
          <button type="button" onClick={() => setMonth(currentMonth)} className="btn btn-ghost btn-sm border-base-300 text-xs">
            Shu oy
          </button>
        )}
      </div>

      {isCurrent && (
        <p className="-mt-2 text-xs font-medium text-base-content/50">
          Joriy oy tugamagan: hisoblangan summa hozirgacha ishlangan kunlarga qarab o'sib boradi.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Xodimlar" value={`${totals.people} ta`} hint={`${totals.paidCount} tasiga to'langan`} icon={FiUsers} />
        <StatCard label="Hisoblangan" value={formatSum(totals.earned)} hint="Davomat va ish natijasi bo'yicha, jarimasiz" icon={FiDollarSign} />
        <StatCard label="Jarimalar" value={formatSum(totals.penalty)} hint="Kechikkan buyurtmalar uchun" icon={FiAlertTriangle} danger={totals.penalty > 0} />
        <StatCard label="To'lanishi kerak" value={formatSum(totals.unpaid)} hint={`Jami qo'lga: ${formatSum(totals.net)}`} icon={FiCheckCircle} />
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={FiUsers} title="Xodim topilmadi" description="Bu oy va filial bo'yicha hisoblanadigan xodim yo'q." />
      ) : (
        <section className="surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr className="text-[11px] uppercase tracking-wider text-base-content/45">
                  <th>Xodim</th>
                  <th className="text-right">Oylik</th>
                  <th className="text-right">Kunlar</th>
                  <th className="text-right">Ish natijasi</th>
                  <th className="text-right">Hisoblangan</th>
                  <th className="text-right">Jarima</th>
                  <th className="text-right">Bonus</th>
                  <th className="text-right">Avans</th>
                  <th className="text-right">Qo'lga tegadi</th>
                  <th>Holat</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const { worker, pay } = row
                  const busy = savingKey === `${worker.id}:${month}`

                  return (
                    <tr key={worker.id} className={worker.status !== 'active' ? 'opacity-60' : ''}>
                      <td className="whitespace-nowrap text-xs">
                        <span className="font-bold">{worker.fullName}</span>
                        <span className="block text-[10px] text-base-content/45">
                          {roleLabel(worker.role)} · {branchName(worker.branchId)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-right text-xs">{formatSum(pay.salary)}</td>
                      <td className="whitespace-nowrap text-right text-xs font-semibold">
                        {pay.workedDays} <span className="text-base-content/40">/ {pay.plannedDays}</span>
                      </td>
                      <td
                        className={`whitespace-nowrap text-right text-xs ${pay.workPercent < 100 ? 'font-bold text-warning' : ''}`}
                        title={workTitle[pay.workKind]}
                      >
                        {pay.workPercent}%
                        <span className="block text-[10px] font-medium text-base-content/40">
                          {pay.workDone} / {pay.workNorm} ta
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-right text-xs">{formatSum(pay.earned)}</td>
                      <td className={`whitespace-nowrap text-right text-xs ${pay.penalty > 0 ? 'font-bold text-error' : 'text-base-content/35'}`}>
                        {pay.penalty > 0 ? (
                          <span title={`${pay.lateCount} ta kechikkan buyurtma × ${settings.penaltyPercent}%`}>
                            −{formatSum(pay.penalty)}
                            <span className="block text-[10px] font-medium">{pay.lateCount} ta kechikish</span>
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="whitespace-nowrap text-right text-xs">{pay.bonus > 0 ? `+${formatSum(pay.bonus)}` : '—'}</td>
                      <td className="whitespace-nowrap text-right text-xs">{pay.advance > 0 ? `−${formatSum(pay.advance)}` : '—'}</td>
                      <td className="whitespace-nowrap text-right text-sm font-extrabold text-primary">{formatSum(pay.net)}</td>
                      <td>
                        <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${pay.paid ? 'bg-success/10 text-success' : 'bg-base-200 text-base-content/55'}`}>
                          {pay.paid ? "To'langan" : "To'lanmagan"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap text-right">
                        <button
                          type="button"
                          disabled={busy || pay.paid}
                          onClick={() => setAdjusting(row)}
                          title={pay.paid ? "To'langan oyni o'zgartirib bo'lmaydi" : 'Bonus va avans'}
                          className="btn btn-ghost btn-xs btn-square"
                          aria-label="Bonus va avans"
                        >
                          <FiEdit2 className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            save(
                              row,
                              pay.paid ? { paid: false, paidAt: null } : { paid: true, paidAt: new Date().toISOString() },
                              pay.paid ? `${worker.fullName}: to'lov bekor qilindi` : `${worker.fullName}: to'langan deb belgilandi`,
                            )
                          }
                          className={`btn btn-xs ml-1 ${pay.paid ? 'btn-ghost border-base-300' : 'btn-primary'}`}
                        >
                          {pay.paid ? 'Bekor qilish' : "To'landi"}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="border-t border-base-300/60 px-4 py-2.5 text-xs text-base-content/45">
            "To'landi" faqat belgi: haqiqiy pul o'tkazmasi tizim ichida qilinmaydi.
          </p>
        </section>
      )}

      {adjusting && (
        <AdjustModal
          row={adjusting}
          saving={savingKey === `${adjusting.worker.id}:${month}`}
          onClose={() => setAdjusting(null)}
          onSave={async (changes) => {
            const ok = await save(adjusting, changes, `${adjusting.worker.fullName}: bonus/avans saqlandi`)
            if (ok) setAdjusting(null)
          }}
        />
      )}
    </div>
  )
}
