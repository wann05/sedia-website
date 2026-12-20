import { ChevronsUpDown, Folder, FolderPlus, LogOut, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../context/useAuth';

function isActivePath(pathname, to) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function Sidebar({
  menuItems,
  kelasList = [],
  onTambahKelas,
  onTutupDrawer,
  searchPlaceholder = 'Cari kelas',
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [openProfile, setOpenProfile] = useState(false);
  const profileRef = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) setOpenProfile(false);
    }
    function handleKey(e) {
      if (e.key === 'Escape' && openProfile) {
        e.stopPropagation();
        setOpenProfile(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [openProfile]);

  useEffect(() => {
    queueMicrotask(() => setOpenProfile(false));
  }, [location.pathname]);

  const filteredKelas = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return kelasList;
    return kelasList.filter(
      (k) =>
        k.nama_kelas?.toLowerCase().includes(q) ||
        k.kode_kelas?.toLowerCase().includes(q),
    );
  }, [kelasList, query]);

  return (
    <aside className="flex h-full w-full flex-col rounded-3xl border border-neutral-200 bg-white p-4 sm:p-5">
      <div className="flex shrink-0 items-center justify-between gap-2 px-1 pb-4">
        <span className="text-2xl font-bold tracking-tight text-neutral-900">SEDIA</span>
        {onTutupDrawer ? (
          <button
            type="button"
            onClick={onTutupDrawer}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 lg:hidden"
            aria-label="Tutup menu"
          >
            <X size={20} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="relative mb-4 shrink-0" ref={profileRef}>
        <button
          type="button"
          onClick={() => setOpenProfile((v) => !v)}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-3 py-2.5 text-left transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          aria-haspopup="menu"
          aria-expanded={openProfile}
          aria-label="Menu profil"
        >
          <Avatar nama={user?.nama} size="md" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-neutral-500">Dosen</p>
            <p className="truncate text-sm font-medium text-neutral-900">{user?.nama}</p>
          </div>
          <ChevronsUpDown size={16} className="shrink-0 text-neutral-400" aria-hidden="true" />
        </button>
        {openProfile ? (
          <div
            className="anim-menu absolute left-0 right-0 top-full z-30 mt-2 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-sm"
            role="menu"
          >
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className="flex min-h-[44px] w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              <LogOut size={16} aria-hidden="true" />
              Keluar
            </button>
          </div>
        ) : null}
      </div>

      {/* Bagian tengah (pencarian, menu utama, dan Kelas Saya) dapat digulir bersama pada layar pendek. */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden pr-1">
        <label className="relative mb-4 block shrink-0">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Cari kelas"
            className="w-full rounded-xl border border-transparent bg-neutral-100 py-2.5 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 transition-colors focus:border-neutral-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
          />
        </label>

        <nav className="shrink-0 space-y-1" aria-label="Menu utama">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActivePath(location.pathname, item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={`flex min-h-[44px] items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-all duration-150 ease-in-out active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                  active
                    ? 'border border-neutral-200 bg-white text-neutral-900 shadow-sm'
                    : 'border border-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
                }`}
              >
                <Icon size={18} className={`shrink-0 ${active ? 'text-neutral-900' : 'text-neutral-400'}`} aria-hidden="true" />
                <span className={`truncate ${active ? 'font-medium' : ''}`}>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="my-4 shrink-0 border-t border-neutral-200" />

        <div className="flex flex-col">
          <div className="mb-2 flex items-center justify-between pl-1">
            <p className="text-xs font-medium tracking-wide text-neutral-400">Kelas Saya</p>
            {onTambahKelas ? (
              <button
                type="button"
                onClick={onTambahKelas}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                aria-label="Buat kelas"
                title="Buat kelas"
              >
                <FolderPlus size={16} aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <div className="space-y-0.5 pb-1">
            {filteredKelas.length === 0 ? (
              <p className="px-2 py-3 text-sm text-neutral-400">
                {query.trim() ? 'Kelas tidak ditemukan.' : 'Belum ada kelas.'}
              </p>
            ) : (
              filteredKelas.map((k) => {
                const to = `/dosen/kelas/${k.id_kelas}`;
                const active = isActivePath(location.pathname, to);
                return (
                  <button
                    key={k.id_kelas}
                    type="button"
                    onClick={() => navigate(to)}
                    title={k.nama_kelas}
                    className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-all duration-150 ease-in-out active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                      active ? 'bg-neutral-100 font-medium text-neutral-900' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                    }`}
                  >
                    <Folder size={16} className={`shrink-0 ${active ? 'text-neutral-900' : 'text-neutral-400'}`} aria-hidden="true" />
                    <span className="truncate">{k.nama_kelas}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
