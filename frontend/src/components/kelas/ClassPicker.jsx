import { ArrowRight, Folder } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useKelas } from '../../context/useKelas';
import { useAnimasiAwal } from '../../hooks/useAnimasiAwal';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import LoadingBlock from '../ui/LoadingBlock';

export default function ClassPicker({ judul, target }) {
  const { daftarKelas, loading, error } = useKelas();
  const animasiAwal = useAnimasiAwal(!loading && daftarKelas.length > 0);

  return (
    <Card className="p-6 sm:p-8">
      <h1 className="text-2xl font-semibold text-neutral-900">{judul}</h1>
      <p className="mt-1 text-sm text-neutral-500">Pilih kelas untuk melanjutkan.</p>
      <div className="mt-6">
        {loading ? (
          <LoadingBlock label="Memuat daftar kelas..." />
        ) : error ? (
          <EmptyState title="Gagal memuat kelas" description={error.message || 'Coba muat ulang halaman.'} />
        ) : daftarKelas.length === 0 ? (
          <EmptyState icon={Folder} title="Belum ada kelas" description="Buat kelas terlebih dahulu." />
        ) : (
          <div className="anim-fade grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {daftarKelas.map((kelas, index) => (
              <Link
                key={kelas.id_kelas}
                to={target(kelas.id_kelas)}
                style={animasiAwal ? { '--stagger': Math.min(index, 7) } : undefined}
                className={`${animasiAwal ? 'anim-butir ' : ''}group rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-sm active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium text-neutral-900">{kelas.nama_kelas}</p>
                    <p className="mt-1 text-xs tracking-wide text-neutral-500">{kelas.kode_kelas}</p>
                  </div>
                  <ArrowRight size={18} className="shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-neutral-900" aria-hidden="true" />
                </div>
                <div className="mt-5 flex items-center justify-between text-sm text-neutral-500">
                  <span>{kelas.semester} · {kelas.tahun_ajaran}</span>
                  <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-xs text-white">{kelas.jumlah_anggota ?? 0}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
