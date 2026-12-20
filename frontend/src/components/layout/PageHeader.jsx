import { Sun } from 'lucide-react';
import { formatTanggalHeader } from '../../utils/format';

export default function PageHeader({ onOpenSidebar }) {
  return (
    <header className="flex items-center gap-4 px-1 pb-5 pt-1 lg:pt-2">
      {onOpenSidebar && (
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 lg:hidden"
          aria-label="Buka menu"
        >
          <span className="flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
            Menu
          </span>
        </button>
      )}
      <div className="flex min-w-0 items-center gap-3 text-neutral-900">
        <Sun size={30} strokeWidth={1.25} className="shrink-0" aria-hidden="true" />
        <p className="truncate text-2xl font-light sm:text-3xl">{formatTanggalHeader()}</p>
      </div>
    </header>
  );
}
