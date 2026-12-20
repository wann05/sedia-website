export default function LoadingBlock({ label = 'Memuat data...' }) {
  return (
    <div className="space-y-4 py-4" role="status" aria-live="polite" aria-label={label}>
      <div className="animate-pulse space-y-3">
        <div className="h-5 w-44 rounded-xl bg-neutral-200/80" />
        <div className="h-4 w-72 max-w-full rounded-xl bg-neutral-100" />
      </div>
      <div className="animate-pulse space-y-3 pt-2">
        <div className="h-16 w-full rounded-2xl bg-neutral-100" />
        <div className="h-16 w-full rounded-2xl bg-neutral-100" />
      </div>
      <span className="sr-only">{label}</span>
    </div>
  );
}
