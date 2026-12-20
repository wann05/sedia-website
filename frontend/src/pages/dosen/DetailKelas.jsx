import { CalendarDays, Folder, Hash, Trash2, UserMinus, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import CopyButton from '../../components/ui/CopyButton';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import Modal from '../../components/ui/Modal';
import SearchInput from '../../components/ui/SearchInput';
import TombolKembali from '../../components/ui/TombolKembali';
import { useKelas } from '../../context/useKelas';
import { useAnimasiAwal } from '../../hooks/useAnimasiAwal';
import {
  getAnggotaKelas,
  getDetailKelas,
  hapusKelas,
  keluarkanMahasiswa,
} from '../../services/dosenService';
import { formatTanggal } from '../../utils/format';

export default function DetailKelas() {
  const { idKelas } = useParams();
  const navigate = useNavigate();
  const { refresh } = useKelas();

  const [kelas, setKelas] = useState(null);
  const [anggota, setAnggota] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [targetKeluarkan, setTargetKeluarkan] = useState(null);
  const [hapusOpen, setHapusOpen] = useState(false);
  const [namaKonfirmasi, setNamaKonfirmasi] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');
  const animasiAwal = useAnimasiAwal(!loading && anggota.length > 0);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, daftarAnggota] = await Promise.all([
        getDetailKelas(idKelas),
        getAnggotaKelas(idKelas),
      ]);
      setKelas(detail);
      setAnggota(daftarAnggota);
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

  useEffect(() => {
    queueMicrotask(() => {
      setHapusOpen(false);
      setNamaKonfirmasi('');
      setActionError('');
    });
  }, [idKelas]);

  const filteredAnggota = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return anggota;
    return anggota.filter((m) =>
      m.nama?.toLowerCase().includes(q) || m.nim?.toLowerCase().includes(q),
    );
  }, [anggota, query]);

  const handleKeluarkan = async () => {
    if (!targetKeluarkan) return;
    setActionLoading(true);
    setActionError('');
    try {
      await keluarkanMahasiswa(idKelas, targetKeluarkan.id_mahasiswa);
      setAnggota((prev) => prev.filter((m) => m.id_mahasiswa !== targetKeluarkan.id_mahasiswa));
      setKelas((prev) => (prev ? { ...prev, jumlah_anggota: Math.max(0, (prev.jumlah_anggota ?? anggota.length) - 1) } : prev));
      setTargetKeluarkan(null);
      await refresh();
    } catch (err) {
      setActionError(err.message || 'Gagal mengeluarkan mahasiswa.');
      setTargetKeluarkan(null);
    } finally {
      setActionLoading(false);
    }
  };

  const handleHapus = async () => {
    if (!kelas || namaKonfirmasi !== kelas.nama_kelas) return;
    setActionLoading(true);
    setActionError('');
    try {
      await hapusKelas(idKelas);
      await refresh();
      navigate('/dosen/kelas', { replace: true });
    } catch (err) {
      setActionError(err.message || 'Gagal menghapus kelas.');
      setActionLoading(false);
    }
  };

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat detail kelas..." /></Card>;
  }

  if (error || !kelas) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState
          icon={Folder}
          title="Kelas tidak ditemukan"
          description={error?.message || 'Kelas yang Anda cari tidak tersedia.'}
          action={<Button variant="secondary" onClick={() => navigate('/dosen/kelas')}>Kembali</Button>}
        />
      </Card>
    );
  }

  return (
    <div className="anim-fade space-y-5">
      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <TombolKembali fallback="/dosen/kelas" />
            <div className="min-w-0">
              <h1 className="truncate text-2xl font-semibold text-neutral-900">{kelas.nama_kelas}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-500">
                <span className="flex items-center gap-1.5">
                  <Hash size={14} aria-hidden="true" />
                  {kelas.kode_kelas}
                  <CopyButton value={kelas.kode_kelas} label="Salin kode kelas" />
                </span>
                <span>{kelas.semester} · {kelas.tahun_ajaran}</span>
                <span className="flex items-center gap-1.5">
                  <CalendarDays size={14} aria-hidden="true" />
                  Dibuat {formatTanggal(kelas.created_at)}
                </span>
              </div>
            </div>
          </div>
          <Button variant="danger" onClick={() => setHapusOpen(true)}>
            <Trash2 size={16} aria-hidden="true" />
            Hapus Kelas
          </Button>
        </div>
      </Card>

      <Card className="p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-semibold text-neutral-900">Anggota Kelas</h2>
            <Badge>{kelas.jumlah_anggota ?? anggota.length}</Badge>
          </div>
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Cari nama atau NIM"
            ariaLabel="Cari anggota kelas"
            className="w-full sm:w-64"
          />
        </div>

        <div className="mt-6 divide-y divide-neutral-200">
          {filteredAnggota.length === 0 ? (
            <EmptyState
              icon={Users}
              title={query.trim() ? 'Anggota tidak ditemukan' : 'Belum ada anggota'}
              description={query.trim() ? 'Coba kata kunci lain.' : 'Bagikan kode kelas agar mahasiswa dapat bergabung.'}
            />
          ) : (
            filteredAnggota.map((m, index) => (
              <div
                key={m.id_mahasiswa}
                style={animasiAwal ? { '--stagger': Math.min(index, 7) } : undefined}
                className={`${animasiAwal ? 'anim-butir ' : ''}flex flex-wrap items-center gap-4 py-4 transition-colors duration-150 hover:bg-neutral-50/60`}
              >
                <Avatar nama={m.nama} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-neutral-900">{m.nama}</p>
                  <p className="mt-0.5 text-sm text-neutral-500">
                    {m.nim} · Angkatan {m.angkatan}
                  </p>
                </div>
                <p className="text-sm text-neutral-500">Bergabung {formatTanggal(m.joined_at)}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setActionError('');
                    setTargetKeluarkan(m);
                  }}
                >
                  <UserMinus size={14} aria-hidden="true" />
                  Keluarkan
                </Button>
              </div>
            ))
          )}
        </div>

        {actionError && !hapusOpen && !targetKeluarkan ? (
          <p className="anim-fade mt-4 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{actionError}</p>
        ) : null}
      </Card>

      <ConfirmDialog
        open={!!targetKeluarkan}
        onClose={() => setTargetKeluarkan(null)}
        onConfirm={handleKeluarkan}
        title="Keluarkan Mahasiswa"
        message={`Keluarkan ${targetKeluarkan?.nama || ''} dari kelas ini? Mahasiswa dapat bergabung kembali memakai kode kelas yang sama. Data pengumpulannya tidak dihapus.`}
        confirmLabel="Keluarkan"
        loading={actionLoading}
      />

      <Modal
        open={hapusOpen}
        onClose={() => {
          setHapusOpen(false);
          setNamaKonfirmasi('');
          setActionError('');
        }}
        title="Hapus Kelas"
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setHapusOpen(false);
                setNamaKonfirmasi('');
                setActionError('');
              }}
              disabled={actionLoading}
            >
              Batal
            </Button>
            <Button
              onClick={handleHapus}
              className="min-w-[126px]"
              disabled={namaKonfirmasi !== kelas.nama_kelas || actionLoading}
            >
              {actionLoading ? 'Menghapus...' : 'Hapus Kelas'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm leading-6 text-neutral-600">
            Tindakan ini tidak dapat dibatalkan. Semua anggota, materi, tugas, pengumpulan, nilai, komentar, dan pesan forum ikut terhapus.
          </p>
          <div>
            <label htmlFor="konfirmasi_nama_kelas" className="mb-1.5 block text-sm font-medium text-neutral-800">
              Ketik <span className="font-semibold">{kelas.nama_kelas}</span> untuk mengonfirmasi
            </label>
            <input
              id="konfirmasi_nama_kelas"
              value={namaKonfirmasi}
              onChange={(e) => setNamaKonfirmasi(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-colors duration-200 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
              placeholder={kelas.nama_kelas}
              autoComplete="off"
            />
          </div>
          {actionError ? <p className="anim-fade rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{actionError}</p> : null}
        </div>
      </Modal>
    </div>
  );
}
