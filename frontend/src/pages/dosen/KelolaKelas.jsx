import { Folder } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CopyButton from '../../components/ui/CopyButton';
import FormKelasModal from '../../components/kelas/FormKelasModal';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import { useKelas } from '../../context/useKelas';
import { useAnimasiAwal } from '../../hooks/useAnimasiAwal';

export default function KelolaKelas() {
  const { daftarKelas, loading, error } = useKelas();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const animasiAwal = useAnimasiAwal(!loading && daftarKelas.length > 0);

  return (
    <>
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <h1 className="text-2xl font-semibold text-neutral-900">Kelola Kelas</h1>
          <Button onClick={() => setOpen(true)}>Buat Kelas</Button>
        </div>
        <div className="mt-6">
          {loading ? (
            <LoadingBlock label="Memuat daftar kelas..." />
          ) : error ? (
            <EmptyState title="Gagal memuat kelas" description={error.message || 'Coba muat ulang halaman.'} />
          ) : daftarKelas.length === 0 ? (
            <EmptyState
              icon={Folder}
              title="Belum ada kelas"
              description="Buat kelas pertama Anda untuk mulai mengelola pembelajaran."
              action={<Button onClick={() => setOpen(true)}>Buat Kelas Pertama</Button>}
            />
          ) : (
            <div className="anim-fade grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {daftarKelas.map((kelas, index) => (
                <div
                  key={kelas.id_kelas}
                  role="button"
                  tabIndex={0}
                  style={animasiAwal ? { '--stagger': Math.min(index, 7) } : undefined}
                  onClick={() => navigate(`/dosen/kelas/${kelas.id_kelas}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigate(`/dosen/kelas/${kelas.id_kelas}`);
                    }
                  }}
                  className={`${animasiAwal ? 'anim-butir ' : ''}cursor-pointer rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-sm active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-neutral-900">{kelas.nama_kelas}</p>
                      <div className="mt-1 flex items-center gap-1">
                        <span className="text-xs tracking-wide text-neutral-500">{kelas.kode_kelas}</span>
                        <CopyButton value={kelas.kode_kelas} />
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 flex items-center justify-between text-sm text-neutral-500">
                    <span>{kelas.semester} · {kelas.tahun_ajaran}</span>
                    <span className="rounded-full bg-neutral-900 px-2 py-0.5 text-xs text-white">{kelas.jumlah_anggota ?? 0}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>
      <FormKelasModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
