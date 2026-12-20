import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import SidebarDosen from '../components/layout/SidebarDosen';

export default function DosenLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    queueMicrotask(() => setSidebarOpen(false));
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-neutral-100">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-5 p-4 lg:p-6">
        <div className="hidden w-[280px] shrink-0 lg:block">
          <div className="sticky top-6 h-[calc(100vh-3rem)]">
            <SidebarDosen />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <PageHeader onOpenSidebar={() => setSidebarOpen(true)} />
          <Outlet />
        </main>
      </div>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-neutral-900/20" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-[min(320px,88vw)] p-3">
            <div className="relative h-full">
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="absolute -top-1 right-1 z-10 rounded-lg bg-white p-2 text-neutral-700 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                aria-label="Tutup menu"
              >
                <X size={18} />
              </button>
              <SidebarDosen />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
