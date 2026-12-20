import { LogOut, Sun } from 'lucide-react';
import Button from '../ui/Button';
import Avatar from '../ui/Avatar';
import Card from '../ui/Card';
import { useAuth } from '../../context/useAuth';

export default function MahasiswaTopbar() {
  const { user, logout } = useAuth();

  return (
    <Card as="header" className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
      <div className="flex items-center gap-3">
        <Sun size={26} strokeWidth={1.25} className="shrink-0 text-neutral-900" aria-hidden="true" />
        <div>
          <p className="text-lg font-bold tracking-tight leading-none text-neutral-900">SEDIA</p>
          <p className="mt-1 text-xs text-neutral-500">Portal Mahasiswa</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium text-neutral-900">{user?.nama}</p>
          <p className="text-xs text-neutral-500">{user?.nim}</p>
        </div>
        <Avatar nama={user?.nama} />
        <Button variant="secondary" size="sm" onClick={logout} aria-label="Keluar">
          <LogOut size={15} aria-hidden="true" />
          Keluar
        </Button>
      </div>
    </Card>
  );
}
