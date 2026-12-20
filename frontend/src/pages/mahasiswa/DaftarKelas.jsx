import { Plus, School } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import CopyButton from '../../components/ui/CopyButton';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import GabungKelasModal from '../../components/kelas/GabungKelasModal';
import { useAnimasiAwal } from '../../hooks/useAnimasiAwal';
import { getKelasMahasiswa } from '../../services/mahasiswaService';

export default function DaftarKelas() {
  const [kelasList, setKelasList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const animasiAwal = useAnimasiAwal(!loading && kelasList.length > 0);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setKelasList(await getKelasMahasiswa());
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      loadData().catch(() => {});
    });
  }, [loadData]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900 sm:text-3xl">Daftar Kelas</h1>
          <p className="mt-1 text-sm text-neutral-500">Kelas yang sedang Anda ikuti.</p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <Plus size={16} aria-hidden="true" />
          Gabung Kelas
        </Button>
      </div>

      {loading ? (
        <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat daftar kelas..." /></Card>
      ) : error ? (
        <Card className="p-6 sm:p-8">
          <EmptyState icon={School} title="Gagal memuat kelas" description={error.message || 'Coba muat ulang halaman.'} />
        </Card>
      ) : kelasList.length === 0 ? (
        <Card className="p-6 sm:p-8">
          <EmptyState
            icon={School}
            title="Belum ada kelas"
            description="Gabung ke kelas menggunakan kode yang diberikan dosen."
            action={<Button onClick={() => setModalOpen(true)}>Gabung Kelas</Button>}
          />
        </Card>
      ) : (
        <div className="anim-fade grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {kelasList.map((kelas, index) => (
            <Card
              key={kelas.id_kelas}
              style={animasiAwal ? { '--stagger': Math.min(index, 7) } : undefined}
              className={`${animasiAwal ? 'anim-butir ' : ''}flex flex-col p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-sm sm:p-6`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="truncate text-xl font-semibold text-neutral-900">{kelas.nama_kelas}</h2>
                  <p className="mt-1 text-sm text-neutral-500">
                    {kelas.semester} · {kelas.tahun_ajaran}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600">
                  {kelas.jumlah_tugas_belum_dikumpulkan ?? 0} tugas
                </span>
              </div>

              <div className="mt-5 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <span className="text-neutral-500">Dosen</span>
                  <span className="truncate text-right text-neutral-900">{kelas.dosen?.nama || '-'}</span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-neutral-500">Anggota</span>
                  <span className="text-neutral-900">{kelas.jumlah_anggota ?? 0} mahasiswa</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-neutral-200 pt-4">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-medium tracking-wide text-neutral-700 tabular-nums">{kelas.kode_kelas}</span>
                  <CopyButton value={kelas.kode_kelas} />
                </div>
                <Link to={`/mahasiswa/kelas/${kelas.id_kelas}`}>
                  <Button size="sm">Lihat Kelas</Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}

      <GabungKelasModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onJoined={loadData}
      />
    </div>
  );
}
