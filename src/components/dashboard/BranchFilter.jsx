import { FiFilter } from 'react-icons/fi'

export default function BranchFilter({ branches, value, onChange }) {
  return (
    <div className="relative w-full sm:w-auto">
      <FiFilter className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-base-content/40" />
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Filial bo'yicha filtr"
        className="select select-sm w-full border-base-300 bg-base-100 pl-9 text-xs font-bold sm:w-auto"
      >
        <option value="all">Barcha filiallar</option>
        {branches.map((branch) => (
          <option key={branch.id} value={branch.id}>
            {branch.name}
          </option>
        ))}
      </select>
    </div>
  )
}
