import { ArrowRight, CalendarDays, ClipboardCheck } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import { getDetailKelas, getTugasKelas } from '../../services/dosenService';
import { formatTanggalWaktu } from '../../utils/format';

export default function DaftarTugas() {
  const { idKelas } = useParams();
  const navigate = useNavigate();
  const [kelas, setKelas] = useState(null);
  const [tugas, setTugas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, daftarTugas] = await Promise.all([
        getDetailKelas(idKelas),
        getTugasKelas(idKelas),
      ]);
      setKelas(detail);
      setTugas(daftarTugas);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [idKelas]);

  useEffect(() => {
    queueMicrotask(() => {
      loadData().catch(() => {});
    });
  }, [loadData]);

  return (
    <Card className="p-6 sm:p-8">
      <h1 className="text-2xl font-normal text-neutral-900">
        {kelas ? `Pengumpulan Tugas · ${kelas.nama_kelas}` : 'Pengumpulan Tugas'}
      </h1>
      {kelas ? (
        <p className="mt-1 text-sm text-neutral-500">{kelas.kode_kelas} · {kelas.semester} · {kelas.tahun_ajaran}</p>
      ) : null}

      <div className="mt-6">
        {loading ? (
          <LoadingBlock label="Memuat daftar tugas..." />
        ) : error ? (
          <EmptyState title="Gagal memuat tugas" description={error.message || 'Coba muat ulang halaman.'} />
        ) : tugas.length === 0 ? (
          <EmptyState icon={ClipboardCheck} title="Belum ada tugas" description="Belum ada tugas yang dibuat untuk kelas ini." />
        ) : (
          <div className="divide-y divide-neutral-200">
            {tugas.map((item) => (
              <button
                key={item.id_materi}
                type="button"
                onClick={() => navigate(`/dosen/pengumpulan/${idKelas}/${item.id_materi}`)}
                className="group flex w-full flex-wrap items-center justify-between gap-4 py-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate font-medium text-neutral-900 group-hover:text-black">{item.judul}</p>
                    <ArrowRight size={15} className="shrink-0 text-neutral-400 group-hover:text-neutral-900" aria-hidden="true" />
                  </div>
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-500">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} aria-hidden="true" />
                      {formatTanggalWaktu(item.deadline)}
                    </span>
                    <span>Bobot {item.bobot_nilai == null ? '-' : `${item.bobot_nilai}%`}</span>
                  </div>
                  <p className="mt-2 text-sm text-neutral-500">
                    {item.jumlah_mengumpulkan ?? 0} dari {item.jumlah_anggota ?? 0} mahasiswa mengumpulkan
                  </p>
                </div>
                {item.jumlah_belum_dinilai > 0 ? (
                  <span className="flex items-center gap-2 text-sm text-neutral-500">
                    Belum dinilai
                    <Badge>{item.jumlah_belum_dinilai}</Badge>
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
