export default function RootLoader({ label = 'Sedap yuklanmoqda…' }) {
  return (
    <div className="grid min-h-screen place-items-center bg-base-200">
      <div className="flex flex-col items-center gap-3 text-base-content/60">
        <span className="loading loading-spinner loading-lg text-primary" />
        <p className="text-sm font-medium">{label}</p>
      </div>
    </div>
  )
}
