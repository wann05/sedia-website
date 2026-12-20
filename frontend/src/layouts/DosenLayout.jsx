import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Outlet, useLocation } from 'react-router-dom';
import PageHeader from '../components/layout/PageHeader';
import SidebarDosen from '../components/layout/SidebarDosen';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function DosenLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const menuButtonRef = useRef(null);
  const drawerRootRef = useRef(null);
  const drawerPanelRef = useRef(null);
  const pernahTerbukaRef = useRef(false);

  useEffect(() => {
    queueMicrotask(() => setSidebarOpen(false));
  }, [location.pathname]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const onResize = (e) => {
      if (e.matches) setSidebarOpen(false);
    };
    media.addEventListener('change', onResize);
    return () => media.removeEventListener('change', onResize);
  }, []);

  useEffect(() => {
    if (drawerRootRef.current) {
      drawerRootRef.current.inert = !sidebarOpen;
    }

    if (!sidebarOpen) {
      if (pernahTerbukaRef.current) {
        pernahTerbukaRef.current = false;
        if (menuButtonRef.current && menuButtonRef.current.getClientRects().length > 0) {
          menuButtonRef.current.focus();
        }
      }
      return undefined;
    }

    pernahTerbukaRef.current = true;
    const overflowSebelumnya = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const fokusPertama = window.requestAnimationFrame(() => {
      const elemenFokus = drawerPanelRef.current?.querySelector(FOCUSABLE_SELECTOR);
      elemenFokus?.focus();
    });

    const handleKeyDown = (e) => {
      if (document.querySelector('[data-modal-aktif="true"]')) return;
      if (e.key === 'Escape') {
        setSidebarOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !drawerPanelRef.current) return;

      const semuaFokus = Array.from(drawerPanelRef.current.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
        (el) => el.getClientRects().length > 0,
      );
      if (semuaFokus.length === 0) return;

      const pertama = semuaFokus[0];
      const terakhir = semuaFokus[semuaFokus.length - 1];

      if (e.shiftKey && (document.activeElement === pertama || !drawerPanelRef.current.contains(document.activeElement))) {
        e.preventDefault();
        terakhir.focus();
      } else if (!e.shiftKey && (document.activeElement === terakhir || !drawerPanelRef.current.contains(document.activeElement))) {
        e.preventDefault();
        pertama.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(fokusPertama);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = overflowSebelumnya;
    };
  }, [sidebarOpen]);

  return (
    <div className="min-h-screen bg-neutral-100">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-5 p-4 lg:p-6">
        <div className="hidden w-[280px] shrink-0 lg:block">
          <div className="sticky top-6 h-[calc(100dvh-3rem)]">
            <SidebarDosen />
          </div>
        </div>

        <main className="min-w-0 flex-1">
          <PageHeader
            onOpenSidebar={() => setSidebarOpen(true)}
            menuButtonRef={menuButtonRef}
            sidebarOpen={sidebarOpen}
            drawerId="sidebar-dosen"
          />
          <div key={location.pathname} className="anim-halaman">
            <Outlet />
          </div>
        </main>
      </div>

      {createPortal(
        <div
          ref={drawerRootRef}
          id="sidebar-dosen"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          aria-hidden={!sidebarOpen}
          className={`fixed inset-0 z-40 lg:hidden ${
            sidebarOpen
              ? 'visible pointer-events-auto opacity-100'
              : 'invisible pointer-events-none opacity-0 [transition:visibility_0s_linear_250ms,opacity_250ms_ease-in-out]'
          }`}
        >
          <div
            className={`absolute inset-0 bg-neutral-900/20 transition-opacity duration-250 ease-out ${
              sidebarOpen ? 'opacity-100' : 'opacity-0'
            }`}
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div
            ref={drawerPanelRef}
            style={{
              paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
              paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
              paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
            }}
            className={`relative h-full w-[min(320px,85vw)] transition-transform duration-250 ease-out ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full'
            }`}
          >
            <SidebarDosen onTutupDrawer={() => setSidebarOpen(false)} />
          </div>
        </div>,
        document.body,
      )}
    </div>
  );
}
