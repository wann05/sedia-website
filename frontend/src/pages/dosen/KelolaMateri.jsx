import { CalendarDays, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import ToggleTabs from '../../components/ui/ToggleTabs';
import TombolKembali from '../../components/ui/TombolKembali';
import { useAnimasiAwal } from '../../hooks/useAnimasiAwal';
import {
  getDetailKelas,
  getMateriKelas,
  hapusMateri,
} from '../../services/dosenService';
import { formatTanggalWaktu } from '../../utils/format';

const TABS = [
  { value: 'materi', label: 'Materi' },
  { value: 'tugas', label: 'Tugas' },
];

export default function KelolaMateri() {
  const { idKelas } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tipe, setTipe] = useState(searchParams.get('tipe') === 'tugas' ? 'tugas' : 'materi');

  const [kelas, setKelas] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [targetHapus, setTargetHapus] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const animasiAwal = useAnimasiAwal(!loading && items.length > 0);

  useEffect(() => {
    queueMicrotask(() => setTipe(searchParams.get('tipe') === 'tugas' ? 'tugas' : 'materi'));
  }, [searchParams]);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, daftar] = await Promise.all([
        getDetailKelas(idKelas),
        getMateriKelas(idKelas, tipe),
      ]);
      setKelas(detail);
      setItems(daftar);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [idKelas, tipe]);

  useEffect(() => {
    queueMicrotask(() => {
      loadData().catch(() => {});
    });
  }, [loadData]);

  const changeTipe = (value) => {
    setTipe(value);
    setActionError('');
    setSearchParams({ tipe: value }, { replace: true });
  };

  const handleHapus = async () => {
    if (!targetHapus) return;
    setActionLoading(true);
    setActionError('');
    try {
      await hapusMateri(targetHapus.id_materi);
      setItems((prev) => prev.filter((item) => item.id_materi !== targetHapus.id_materi));
      setTargetHapus(null);
    } catch (err) {
      setActionError(err.message || 'Gagal menghapus data.');
      setTargetHapus(null);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <>
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <TombolKembali fallback="/dosen/materi" />
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900">{kelas?.nama_kelas || 'Kelola Materi'}</h1>
              {kelas ? (
                <p className="mt-1 text-sm text-neutral-500">
                  {kelas.kode_kelas} · {kelas.semester} · {kelas.tahun_ajaran}
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ToggleTabs tabs={TABS} value={tipe} onChange={changeTipe} />
            <Button onClick={() => navigate(`/dosen/materi/${idKelas}/baru?tipe=${tipe}`)}>
              <Plus size={16} aria-hidden="true" />
              Tambah
            </Button>
          </div>
        </div>

        <div className="mt-6">
          {loading ? (
            <LoadingBlock label="Memuat daftar..." />
          ) : error ? (
            <EmptyState title="Gagal memuat data" description={error.message || 'Coba muat ulang halaman.'} />
          ) : items.length === 0 ? (
            <EmptyState
              icon={FileText}
              title={tipe === 'tugas' ? 'Belum ada tugas' : 'Belum ada materi'}
              description={tipe === 'tugas' ? 'Tambahkan tugas pertama untuk kelas ini.' : 'Tambahkan materi pertama untuk kelas ini.'}
            />
          ) : (
            <div key={tipe} className="anim-fade divide-y divide-neutral-200">
              {items.map((item, index) => (
                <div
                  key={item.id_materi}
                  style={animasiAwal ? { '--stagger': Math.min(index, 7) } : undefined}
                  className={`${animasiAwal ? 'anim-butir ' : ''}flex flex-wrap items-start justify-between gap-4 py-5 transition-colors duration-150 hover:bg-neutral-50/70`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-neutral-900">{item.judul}</p>
                    {item.deskripsi ? (
                      <p className="mt-1 line-clamp-2 text-sm leading-6 text-neutral-500">{item.deskripsi}</p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-neutral-500">
                      <span>Diubah {formatTanggalWaktu(item.updated_at)}</span>
                      <span className="flex items-center gap-1.5">
                        <FileText size={13} aria-hidden="true" />
                        {item.jumlah_lampiran ?? item.lampiran?.length ?? 0} lampiran
                      </span>
                      {item.tipe === 'tugas' ? (
                        <>
                          <span className="flex items-center gap-1.5">
                            <CalendarDays size={13} aria-hidden="true" />
                            Deadline {formatTanggalWaktu(item.deadline)}
                          </span>
                          <span>Bobot {item.bobot_nilai == null ? '-' : `${item.bobot_nilai}%`}</span>
                        </>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => navigate(`/dosen/materi/${idKelas}/${item.id_materi}/edit?tipe=${tipe}`)}
                    >
                      <Pencil size={14} aria-hidden="true" />
                      Ubah
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setActionError('');
                        setTargetHapus(item);
                      }}
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Hapus
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {actionError ? <p className="anim-fade mt-4 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{actionError}</p> : null}
      </Card>

      <ConfirmDialog
        open={!!targetHapus}
        onClose={() => setTargetHapus(null)}
        onConfirm={handleHapus}
        title={targetHapus?.tipe === 'tugas' ? 'Hapus Tugas' : 'Hapus Materi'}
        message={`Hapus "${targetHapus?.judul || ''}"? ${targetHapus?.tipe === 'tugas' ? 'Pengumpulan, nilai, dan komentar terkait juga ikut terhapus.' : 'Lampiran terkait juga ikut terhapus.'}`}
        confirmLabel="Hapus"
        loading={actionLoading}
      />
    </>
  );
}
