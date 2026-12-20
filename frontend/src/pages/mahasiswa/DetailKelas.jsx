import { School } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import Card from '../../components/ui/Card';
import CopyButton from '../../components/ui/CopyButton';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import ToggleTabs from '../../components/ui/ToggleTabs';
import TombolKembali from '../../components/ui/TombolKembali';
import { getDetailKelasMahasiswa, getDaftarMateriMahasiswa } from '../../services/mahasiswaService';
import AnggotaTab from './tabs/AnggotaTab';
import ForumTab from './tabs/ForumTab';
import SemuaTab from './tabs/SemuaTab';
import TugasTab from './tabs/TugasTab';

const tabs = [
  { value: 'semua', label: 'Semua' },
  { value: 'tugas', label: 'Tugas' },
  { value: 'forum', label: 'Forum' },
  { value: 'anggota', label: 'Anggota' },
];

export default function DetailKelas() {
  const { idKelas } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [kelas, setKelas] = useState(null);
  const [materi, setMateri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const rawTab = searchParams.get('tab');
  const tab = tabs.some((t) => t.value === rawTab) ? rawTab : 'semua';

  const handleChangeTab = (nextTab) => {
    setSearchParams(nextTab === 'semua' ? {} : { tab: nextTab }, { replace: true });
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, daftarMateri] = await Promise.all([
        getDetailKelasMahasiswa(idKelas),
        getDaftarMateriMahasiswa(idKelas),
      ]);
      setKelas(detail);
      setMateri(daftarMateri.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)));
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

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat kelas..." /></Card>;
  }
  if (error || !kelas) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState icon={School} title="Kelas tidak tersedia" description={error?.message || 'Kelas tidak ditemukan atau Anda tidak terdaftar'} />
      </Card>
    );
  }

  return (
    <div className="anim-fade space-y-5">
      <Card className="p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <TombolKembali fallback="/mahasiswa/kelas" />
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900 sm:text-3xl">{kelas.nama_kelas}</h1>
              <p className="mt-1 text-sm text-neutral-500">
                {kelas.semester} · {kelas.tahun_ajaran}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-sm font-medium tracking-wide text-neutral-700 tabular-nums">{kelas.kode_kelas}</span>
            <CopyButton value={kelas.kode_kelas} />
          </div>
        </div>

        <div className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <div className="rounded-2xl border border-neutral-200 px-4 py-3">
            <p className="text-xs text-neutral-500">Dosen Pengampu</p>
            <p className="mt-1 font-medium text-neutral-900">{kelas.dosen?.nama || '-'}</p>
          </div>
          <div className="rounded-2xl border border-neutral-200 px-4 py-3">
            <p className="text-xs text-neutral-500">Tugas belum dikumpulkan</p>
            <p className="mt-1 font-medium text-neutral-900">{kelas.jumlah_tugas_belum_dikumpulkan ?? 0} tugas</p>
          </div>
        </div>
      </Card>

      <div className="overflow-x-auto">
        <ToggleTabs tabs={tabs} value={tab} onChange={handleChangeTab} />
      </div>

      <div key={tab} className="anim-fade">
        {tab === 'semua' ? <SemuaTab items={materi} /> : null}
        {tab === 'tugas' ? <TugasTab items={materi} /> : null}
        {tab === 'forum' ? <ForumTab idKelas={idKelas} jumlahAnggota={kelas.jumlah_anggota ?? 0} /> : null}
        {tab === 'anggota' ? <AnggotaTab idKelas={idKelas} /> : null}
      </div>
    </div>
  );
}
