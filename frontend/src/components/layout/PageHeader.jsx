import { Sun } from 'lucide-react';
import { formatTanggalHeader, formatTanggalHeaderRingkas } from '../../utils/format';

export default function PageHeader({
  onOpenSidebar,
  menuButtonRef,
  sidebarOpen = false,
  drawerId = 'sidebar-dosen',
}) {
  return (
    <header
      className="flex items-center gap-3 px-1 pb-5 pt-[max(0.25rem,env(safe-area-inset-top))] sm:gap-4 lg:pt-2"
    >
      {onOpenSidebar && (
        <button
          ref={menuButtonRef}
          type="button"
          onClick={onOpenSidebar}
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-700 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 lg:hidden"
          aria-label="Buka menu"
          aria-expanded={sidebarOpen}
          aria-controls={drawerId}
        >
          <span className="flex items-center gap-2">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
            Menu
          </span>
        </button>
      )}
      <div className="flex min-w-0 items-center gap-2.5 text-neutral-900 sm:gap-3">
        <Sun size={24} strokeWidth={1.25} className="shrink-0 sm:h-[30px] sm:w-[30px]" aria-hidden="true" />
        <p className="truncate text-base font-medium sm:hidden">{formatTanggalHeaderRingkas()}</p>
        <p className="hidden truncate text-2xl font-medium sm:block sm:text-3xl">{formatTanggalHeader()}</p>
      </div>
    </header>
  );
}
