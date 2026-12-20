import { CalendarDays, ClipboardCheck } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Avatar from '../../components/ui/Avatar';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import SearchInput from '../../components/ui/SearchInput';
import StatusBadge from '../../components/ui/StatusBadge';
import ToggleTabs from '../../components/ui/ToggleTabs';
import TombolKembali from '../../components/ui/TombolKembali';
import { useAnimasiAwal } from '../../hooks/useAnimasiAwal';
import { getPengumpulanTugas } from '../../services/dosenService';
import { formatTanggalWaktu, statusPengumpulan } from '../../utils/format';

const TABS = [
  { value: 'sudah', label: 'Sudah Mengumpulkan' },
  { value: 'belum', label: 'Belum Mengumpulkan' },
];

export default function DaftarPengumpulan() {
  const { idKelas, idMateri } = useParams();
  const navigate = useNavigate();
  const [tugas, setTugas] = useState(null);
  const [sudah, setSudah] = useState([]);
  const [belum, setBelum] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('sudah');
  const [query, setQuery] = useState('');
  const animasiAwal = useAnimasiAwal(!loading && (sudah.length > 0 || belum.length > 0));

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getPengumpulanTugas(idKelas, idMateri);
      setTugas(data.materi);
      setSudah(data.sudah);
      setBelum(data.belum);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [idKelas, idMateri]);

  useEffect(() => {
    queueMicrotask(() => {
      loadData().catch(() => {});
    });
  }, [loadData]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tab === 'sudah' ? sudah : belum;
    if (!q) return list;
    return list.filter((m) =>
      m.nama?.toLowerCase().includes(q) || m.nim?.toLowerCase().includes(q),
    );
  }, [sudah, belum, tab, query]);

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat pengumpulan..." /></Card>;
  }

  if (error || !tugas) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState
          icon={ClipboardCheck}
          title="Gagal memuat pengumpulan"
          description={error?.message || 'Tugas tidak ditemukan.'}
        />
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <TombolKembali fallback={`/dosen/pengumpulan/${idKelas}`} />
          <div>
            <h1 className="text-2xl font-semibold text-neutral-900">{tugas.judul}</h1>
            <p className="mt-2 flex items-center gap-1.5 text-sm text-neutral-500">
              <CalendarDays size={14} aria-hidden="true" />
              Deadline {formatTanggalWaktu(tugas.deadline)}
            </p>
          </div>
        </div>
        <ToggleTabs tabs={TABS} value={tab} onChange={setTab} />
      </div>

      <div className="mt-6">
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Cari nama atau NIM"
          ariaLabel="Cari mahasiswa"
          className="max-w-sm"
        />
      </div>

      <div key={tab} className="anim-fade mt-5 divide-y divide-neutral-200">
        {filtered.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title={query.trim() ? 'Mahasiswa tidak ditemukan' : tab === 'sudah' ? 'Belum ada yang mengumpulkan' : 'Semua mahasiswa sudah mengumpulkan'}
            description={query.trim() ? 'Coba kata kunci lain.' : undefined}
          />
        ) : (
          filtered.map((m, index) => {
            const isSudah = tab === 'sudah';
            const konten = (
              <>
                <Avatar nama={m.nama} size="lg" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-neutral-900">{m.nama}</p>
                  <p className="mt-0.5 text-sm text-neutral-500">{m.nim}</p>
                </div>
                {isSudah ? (
                  <>
                    <div className="flex flex-col items-start gap-1.5 sm:items-end">
                      <p className="text-sm text-neutral-500">Dikumpulkan {formatTanggalWaktu(m.waktu_pengumpulan)}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge status={statusPengumpulan(m.waktu_pengumpulan, tugas.deadline)} />
                        {m.nilai == null ? (
                          <StatusBadge status="belum_dinilai" />
                        ) : (
                          <Badge>Nilai {m.nilai}</Badge>
                        )}
                      </div>
                    </div>
                    {!m.masih_anggota ? (
                      <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs text-neutral-600">Dikeluarkan</span>
                    ) : null}
                  </>
                ) : (
                  <StatusBadge status={m.status_pengumpulan === 'draft' ? 'draft' : 'belum_dinilai'} label={m.status_pengumpulan === 'draft' ? 'Draft' : 'Belum mengumpulkan'} />
                )}
              </>
            );

            return (
              <div
                key={isSudah ? `${m.id_mahasiswa}-${m.id_pengumpulan}` : m.id_mahasiswa}
                role="button"
                tabIndex={0}
                style={animasiAwal ? { '--stagger': Math.min(index, 7) } : undefined}
                onClick={() => navigate(`/dosen/pengumpulan/${idKelas}/${idMateri}/${m.id_mahasiswa}`)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    navigate(`/dosen/pengumpulan/${idKelas}/${idMateri}/${m.id_mahasiswa}`);
                  }
                }}
                className={`${animasiAwal ? 'anim-butir ' : ''}flex cursor-pointer flex-wrap items-center gap-4 py-4 transition-colors duration-150 hover:bg-neutral-50/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900`}
              >
                {konten}
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
