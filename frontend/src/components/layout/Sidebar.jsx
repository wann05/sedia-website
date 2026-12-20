import { ChevronsUpDown, Folder, FolderPlus, LogOut, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import Avatar from '../ui/Avatar';
import { useAuth } from '../../context/useAuth';

function isActivePath(pathname, to) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

export default function Sidebar({ menuItems, kelasList = [], onTambahKelas, searchPlaceholder = 'Cari kelas' }) {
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
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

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
    <aside className="flex h-full w-full flex-col rounded-3xl border border-neutral-200 bg-white p-5">
      <div className="px-2 pb-5">
        <span className="text-2xl font-extrabold tracking-tight text-neutral-900">SEDIA</span>
      </div>

      <div className="relative mb-5" ref={profileRef}>
        <button
          type="button"
          onClick={() => setOpenProfile((v) => !v)}
          className="flex w-full items-center gap-3 rounded-2xl border border-neutral-200 bg-white px-3 py-3 text-left hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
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
          <div className="absolute left-0 right-0 top-full z-20 mt-2 rounded-2xl border border-neutral-200 bg-white p-1.5 shadow-sm" role="menu">
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-neutral-700 hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
            >
              <LogOut size={16} aria-hidden="true" />
              Keluar
            </button>
          </div>
        ) : null}
      </div>

      <label className="relative mb-5 block">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label="Cari kelas"
          className="w-full rounded-xl border border-transparent bg-neutral-100 py-2.5 pl-9 pr-3 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-neutral-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
        />
      </label>

      <nav className="space-y-1" aria-label="Menu utama">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const active = isActivePath(location.pathname, item.to);
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 rounded-full px-4 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                active
                  ? 'border border-neutral-200 bg-white text-neutral-900 shadow-sm'
                  : 'border border-transparent text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900'
              }`}
            >
              <Icon size={18} className={active ? 'text-neutral-900' : 'text-neutral-400'} aria-hidden="true" />
              <span className={active ? 'font-medium' : ''}>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="my-5 border-t border-neutral-200" />

      <div className="flex min-h-0 flex-1 flex-col">
        <div className="mb-3 flex items-center justify-between px-1">
          <p className="text-xs font-medium tracking-wide text-neutral-400">Kelas Saya</p>
          {onTambahKelas ? (
            <button
              type="button"
              onClick={onTambahKelas}
              className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              aria-label="Buat kelas"
              title="Buat kelas"
            >
              <FolderPlus size={16} />
            </button>
          ) : null}
        </div>
        <div className="min-h-0 flex-1 space-y-0.5 overflow-y-auto pr-1">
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
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                    active ? 'bg-neutral-100 text-neutral-900' : 'text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900'
                  }`}
                >
                  <Folder size={16} className={active ? 'text-neutral-900' : 'text-neutral-400'} aria-hidden="true" />
                  <span className="truncate">{k.nama_kelas}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
