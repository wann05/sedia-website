import { ClipboardList, FileText } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAnimasiAwal } from '../../hooks/useAnimasiAwal';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import StatusBadge from '../ui/StatusBadge';
import { formatTanggalWaktu, sisaWaktu, statusTugasMahasiswa } from '../../utils/format';

export default function MateriListMahasiswa({ items = [] }) {
  const animasiAwal = useAnimasiAwal(items.length > 0);

  if (items.length === 0) {
    return <EmptyState icon={FileText} title="Belum ada konten" description="Belum ada materi atau tugas pada kelas ini." />;
  }

  return (
    <div className="divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200">
      {items.map((item, index) => {
        const tugas = item.tipe === 'tugas';
        const status = statusTugasMahasiswa(item, item.pengumpulan_saya);
        const Icon = tugas ? ClipboardList : FileText;
        const to = tugas ? `/mahasiswa/tugas/${item.id_materi}` : `/mahasiswa/materi/${item.id_materi}`;
        return (
          <div
            key={item.id_materi}
            style={animasiAwal ? { '--stagger': Math.min(index, 7) } : undefined}
            className={`${animasiAwal ? 'anim-butir ' : ''}flex flex-wrap items-center gap-4 px-4 py-4 transition-colors duration-150 hover:bg-neutral-50/70 sm:px-5`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <Icon size={18} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate font-medium text-neutral-900">{item.judul}</p>
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600">
                  {tugas ? 'Tugas' : 'Materi'}
                </span>
                {tugas ? <StatusBadge status={status.status} label={status.label} /> : null}
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-neutral-500">{item.deskripsi || '-'}</p>
              <p className="mt-1 text-xs text-neutral-400">
                {tugas && item.deadline
                  ? `Tenggat ${formatTanggalWaktu(item.deadline)} · ${sisaWaktu(item.deadline)}`
                  : formatTanggalWaktu(item.created_at)}
              </p>
            </div>
            <Link to={to}>
              <Button variant="secondary" size="sm">Lihat</Button>
            </Link>
          </div>
        );
      })}
    </div>
  );
}
