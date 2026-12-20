export default function LoadingBlock({ label = 'Memuat data...' }) {
  return (
    <div className="flex items-center justify-center px-6 py-16 text-sm text-neutral-500" role="status" aria-live="polite">
      <div className="flex items-center gap-3">
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-neutral-200 border-t-neutral-700" aria-hidden="true" />
        <span>{label}</span>
      </div>
    </div>
  );
}
