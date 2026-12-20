import { ClipboardList, Download, FileText, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ChatThread from '../../components/chat/ChatThread';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import StatusBadge from '../../components/ui/StatusBadge';
import TombolKembali from '../../components/ui/TombolKembali';
import { useAuth } from '../../context/useAuth';
import { unduhBerkas } from '../../services/api';
import {
  batalkanPengumpulanMahasiswa,
  getKomentarPribadiMahasiswa,
  getMateriMahasiswa,
  getPengumpulanSayaMahasiswa,
  kumpulkanTugasMahasiswa,
  kirimKomentarPribadiMahasiswa,
} from '../../services/mahasiswaService';
import { buatSocket, tambahPesanUnik } from '../../services/socket';
import { formatTanggalWaktu, sisaWaktu, statusTugasMahasiswa } from '../../utils/format';

export default function DetailTugas() {
  const { idMateri } = useParams();
  const { user } = useAuth();
  const [materi, setMateri] = useState(null);
  const [pengumpulan, setPengumpulan] = useState(null);
  const [komentar, setKomentar] = useState([]);
  const [catatan, setCatatan] = useState('');
  const [berkas, setBerkas] = useState([]);
  const [hapusDraftIds, setHapusDraftIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formError, setFormError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [chatError, setChatError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const handleUnduhLampiranMateri = async (file) => {
    if (import.meta.env.VITE_USE_MOCK !== 'false') return;
    setDownloadError('');
    try {
      await unduhBerkas(`/lampiran/materi/${file.id_file ?? file.id_lampiran}`, file.nama_file);
    } catch (err) {
      setDownloadError(err.message || 'Berkas tidak tersedia di server');
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [dataMateri, dataPengumpulan, dataKomentar] = await Promise.all([
        getMateriMahasiswa(idMateri),
        getPengumpulanSayaMahasiswa(idMateri),
        getKomentarPribadiMahasiswa(idMateri),
      ]);
      setMateri(dataMateri);
      setPengumpulan(dataPengumpulan);
      setKomentar(dataKomentar);
      setCatatan(dataPengumpulan?.catatan_mahasiswa || '');
      setBerkas([]);
      setHapusDraftIds([]);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [idMateri]);

  useEffect(() => {
    queueMicrotask(() => {
      loadData().catch(() => {});
    });
  }, [loadData]);

  const siapSocket = Boolean(materi);

  useEffect(() => {
    if (!siapSocket) return undefined;
    const socket = buatSocket();
    if (!socket) return undefined;

    let aktif = true;
    let pernahTersambung = false;

    const saatTersambung = () => {
      socket.emit('komentar:gabung', { idMateri });
      if (pernahTersambung) {
        // Ambil ulang riwayat saat tersambung kembali agar komentar yang masuk saat terputus tidak terlewat.
        getKomentarPribadiMahasiswa(idMateri)
          .then((daftar) => {
            if (!aktif) return;
            setKomentar((prev) => daftar.reduce((acc, item) => tambahPesanUnik(acc, item, 'id_komentar'), prev));
          })
          .catch(() => {});
      }
      pernahTersambung = true;
    };

    const terimaKomentar = (pesanBaru) => {
      if (Number(pesanBaru?.id_materi) !== Number(idMateri)) return;
      setKomentar((prev) => tambahPesanUnik(prev, pesanBaru, 'id_komentar'));
    };

    socket.on('connect', saatTersambung);
    socket.on('komentar:pesan', terimaKomentar);

    return () => {
      aktif = false;
      socket.emit('komentar:keluar', { idMateri });
      socket.off('connect', saatTersambung);
      socket.off('komentar:pesan', terimaKomentar);
      socket.disconnect();
    };
  }, [siapSocket, idMateri]);

  const handleUnduhLampiranPengumpulan = async (file) => {
    if (import.meta.env.VITE_USE_MOCK !== 'false') return;
    setFormError('');
    try {
      await unduhBerkas(`/lampiran/pengumpulan/${file.id_file ?? file.id_lampiran}`, file.nama_file);
    } catch (err) {
      setFormError(err.message || 'Berkas tidak tersedia di server');
    }
  };

  const handleKumpulkan = async (e) => {
    e.preventDefault();
    setFormError('');
    const lampiranDraft = (pengumpulan?.status === 'draft' ? pengumpulan?.lampiran || [] : []).filter(
      (file) => !hapusDraftIds.includes(file.id_file ?? file.id_lampiran),
    );
    const payloadBerkas = [
      ...lampiranDraft.map((file) => ({ nama_file: file.nama_file })),
      ...berkas.map((file) => ({ nama_file: file.name, file })),
    ];
    if (payloadBerkas.length === 0) {
      setFormError('Minimal satu berkas harus dilampirkan.');
      return;
    }
    setActionLoading(true);
    try {
      const hasil = await kumpulkanTugasMahasiswa(idMateri, {
        berkas: payloadBerkas,
        catatan_mahasiswa: catatan,
        hapus_lampiran: hapusDraftIds,
      });
      setPengumpulan(hasil);
      setBerkas([]);
      setHapusDraftIds([]);
    } catch (err) {
      setFormError(err.message || 'Gagal mengumpulkan tugas.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleBatalkan = async () => {
    setFormError('');
    setActionLoading(true);
    try {
      const hasil = await batalkanPengumpulanMahasiswa(idMateri);
      setPengumpulan(hasil);
      setCatatan(hasil.catatan_mahasiswa || '');
      setHapusDraftIds([]);
    } catch (err) {
      setFormError(err.message || 'Gagal membatalkan pengumpulan.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleKirimKomentar = async (isi) => {
    setChatError('');
    try {
      const pesan = await kirimKomentarPribadiMahasiswa(idMateri, isi);
      setKomentar((prev) => tambahPesanUnik(prev, pesan, 'id_komentar'));
    } catch (err) {
      setChatError(err.message || 'Gagal mengirim komentar.');
      throw err;
    }
  };

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat tugas..." /></Card>;
  }
  if (error || !materi) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState icon={ClipboardList} title="Tugas tidak tersedia" description={error?.message || 'Tugas tidak ditemukan.'} />
      </Card>
    );
  }

  const status = statusTugasMahasiswa(materi, pengumpulan);
  const deadlineLewat = !!materi.deadline && new Date() > new Date(materi.deadline);
  const sudahDinilai = pengumpulan?.nilai != null;
  const sudahDikumpulkan = pengumpulan?.status === 'dikumpulkan';
  const bisaKumpulkan = !sudahDinilai && !sudahDikumpulkan;
  const bisaBatalkan = sudahDikumpulkan && !sudahDinilai && !deadlineLewat;
  const draftLampiran = (pengumpulan?.status === 'draft' ? pengumpulan?.lampiran || [] : []).filter(
    (file) => !hapusDraftIds.includes(file.id_file ?? file.id_lampiran),
  );

  return (
    <div className="anim-fade space-y-5">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr),minmax(0,0.9fr)]">
        <div className="min-w-0 space-y-5">
          <Card className="p-5 sm:p-8">
            <div className="flex items-start gap-3">
              <TombolKembali fallback={`/mahasiswa/kelas/${materi.id_kelas}?tab=tugas`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600">Tugas</span>
                  <StatusBadge status={status.status} label={status.label} />
                  {materi.bobot_nilai != null ? (
                    <span className="text-sm text-neutral-500">Bobot {materi.bobot_nilai}</span>
                  ) : null}
                </div>
                <h1 className="mt-4 text-2xl font-semibold text-neutral-900 sm:text-3xl">{materi.judul}</h1>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-neutral-600">{materi.deskripsi || '-'}</p>
              </div>
            </div>

            <div className="mt-6 space-y-3 border-t border-neutral-200 pt-5 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-neutral-500">Deadline</span>
                <span className="text-right text-neutral-900">{formatTanggalWaktu(materi.deadline)}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-neutral-500">Sisa waktu</span>
                <span className="text-neutral-900">{sisaWaktu(materi.deadline)}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-neutral-500">Dosen Pengampu</span>
                <div className="flex items-center gap-2">
                  <span className="text-right text-neutral-900">{materi.dosen?.nama || '-'}</span>
                  <Avatar nama={materi.dosen?.nama} size="sm" />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-8">
            <h2 className="text-2xl font-semibold text-neutral-900">Lampiran Soal</h2>
            <div className="mt-5 divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
              {materi.lampiran?.length ? (
                materi.lampiran.map((file) => (
                  <div key={file.id_file} className="flex items-center gap-3 px-4 py-3">
                    <FileText size={16} className="shrink-0 text-neutral-400" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">{file.nama_file}</span>
                    <Button variant="secondary" size="sm" onClick={() => handleUnduhLampiranMateri(file)} aria-label={`Unduh ${file.nama_file}`}>
                      <Download size={14} aria-hidden="true" />
                      Unduh
                    </Button>
                  </div>
                ))
              ) : (
                <p className="px-4 py-5 text-sm text-neutral-500">Tidak ada lampiran soal.</p>
              )}
            </div>
            {downloadError ? <p className="anim-fade mt-4 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{downloadError}</p> : null}
          </Card>

          {sudahDinilai ? (
            <Card className="p-5 sm:p-8">
              <h2 className="text-2xl font-semibold text-neutral-900">Penilaian</h2>
              <div className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="text-neutral-500">Nilai</span>
                  <span className="text-lg font-semibold text-neutral-900">{pengumpulan.nilai}</span>
                </div>
                <div>
                  <span className="text-neutral-500">Catatan dosen</span>
                  <p className="mt-1 leading-6 text-neutral-800">{pengumpulan.catatan_dosen || '-'}</p>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-neutral-500">Dinilai pada</span>
                  <span className="text-neutral-900">{formatTanggalWaktu(pengumpulan.dinilai_pada)}</span>
                </div>
              </div>
            </Card>
          ) : null}

          <Card className="p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-2xl font-semibold text-neutral-900">Pengumpulan</h2>
              {bisaBatalkan ? (
                <Button variant="secondary" size="sm" onClick={handleBatalkan} disabled={actionLoading}>
                  Batalkan Pengumpulan
                </Button>
              ) : null}
            </div>

            {sudahDikumpulkan ? (
              <div className="mt-5 space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex flex-wrap justify-between gap-2">
                    <span className="text-neutral-500">Waktu pengumpulan</span>
                    <span className="text-neutral-900">{formatTanggalWaktu(pengumpulan.waktu_pengumpulan)}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500">Catatan Anda</span>
                    <p className="mt-1 leading-6 text-neutral-800">{pengumpulan.catatan_mahasiswa || '-'}</p>
                  </div>
                </div>
                <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
                  {pengumpulan.lampiran?.length ? (
                    pengumpulan.lampiran.map((file) => (
                      <div key={file.id_file} className="flex items-center gap-3 px-4 py-3">
                        <FileText size={16} className="shrink-0 text-neutral-400" aria-hidden="true" />
                        <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">{file.nama_file}</span>
                        <Button variant="secondary" size="sm" onClick={() => handleUnduhLampiranPengumpulan(file)} aria-label={`Unduh ${file.nama_file}`}>
                          <Download size={14} aria-hidden="true" />
                          Unduh
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="px-4 py-5 text-sm text-neutral-500">Tidak ada berkas.</p>
                  )}
                </div>
                {sudahDinilai ? <p className="text-xs text-neutral-500">Tugas sudah dinilai sehingga tidak dapat dibatalkan.</p> : null}
              </div>
            ) : null}

            {pengumpulan?.status === 'draft' ? (
              <div className="anim-fade mt-5 space-y-3">
                <div className="rounded-2xl border border-dashed border-neutral-300 px-4 py-3 text-sm text-neutral-600">
                  Draft tersimpan. Berkas draft tetap dipertahankan kecuali Anda menghapusnya.
                </div>
                {draftLampiran.length > 0 ? (
                  <div className="divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
                    {draftLampiran.map((file) => {
                      const fileId = file.id_file ?? file.id_lampiran;
                      return (
                        <div key={fileId} className="flex items-center gap-3 px-4 py-3">
                          <FileText size={16} className="shrink-0 text-neutral-400" aria-hidden="true" />
                          <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">{file.nama_file}</span>
                          <Button variant="secondary" size="sm" onClick={() => handleUnduhLampiranPengumpulan(file)} aria-label={`Unduh ${file.nama_file}`}>
                            <Download size={14} aria-hidden="true" />
                            Unduh
                          </Button>
                          <button
                            type="button"
                            onClick={() => setHapusDraftIds((prev) => (prev.includes(fileId) ? prev : [...prev, fileId]))}
                            className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
                            aria-label={`Hapus berkas ${file.nama_file}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            ) : null}

            {bisaKumpulkan && deadlineLewat ? (
              <p className="anim-fade mt-5 rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 text-sm text-neutral-700">
                Tenggat sudah lewat. Pengumpulan tetap diterima dengan status terlambat.
              </p>
            ) : null}

            {bisaKumpulkan ? (
              <form className="mt-5 space-y-5" onSubmit={handleKumpulkan}>
                <div>
                  <label htmlFor="berkas" className="mb-1.5 block text-sm font-medium text-neutral-800">
                    Berkas Tugas
                  </label>
                  <input
                    id="berkas"
                    type="file"
                    multiple
                    onChange={(e) => setBerkas(Array.from(e.target.files || []))}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-colors duration-200 file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-900 file:px-3 file:py-1.5 file:text-white focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
                  />
                  {berkas.length ? (
                    <p className="mt-2 text-xs text-neutral-500">{berkas.map((file) => file.name).join(', ')}</p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="catatan_mahasiswa" className="mb-1.5 block text-sm font-medium text-neutral-800">
                    Catatan untuk Dosen
                  </label>
                  <textarea
                    id="catatan_mahasiswa"
                    rows={3}
                    value={catatan}
                    onChange={(e) => setCatatan(e.target.value)}
                    placeholder="Opsional"
                    className="w-full resize-y rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-colors duration-200 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
                  />
                </div>
                <Button type="submit" className="min-w-[152px]" disabled={actionLoading}>
                  {actionLoading ? 'Mengirim...' : pengumpulan?.status === 'draft' ? 'Kumpulkan Draft' : 'Kumpulkan Tugas'}
                </Button>
              </form>
            ) : null}

            {!bisaKumpulkan && !sudahDikumpulkan ? (
              <p className="anim-fade mt-5 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">
                {deadlineLewat
                  ? 'Tenggat sudah lewat. Pengumpulan tidak dapat dilakukan.'
                  : 'Tugas sudah dinilai dan tidak dapat diubah.'}
              </p>
            ) : null}

            {formError ? <p className="anim-fade mt-4 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{formError}</p> : null}
          </Card>
        </div>

        <ChatThread
          messages={komentar}
          currentUserId={user.id_user}
          onSend={handleKirimKomentar}
          sending={actionLoading}
          error={chatError}
          errorPlacement="after-list"
          title="Komentar Pribadi"
          description="Percakapan dengan dosen pengampu pada tugas ini."
          fieldId="komentar_pribadi_mahasiswa"
          fieldLabel="Komentar"
          placeholder="Tulis komentar..."
          sendLabel="Kirim"
          emptyTitle="Belum ada komentar"
          emptyDescription="Tanyakan hal yang kurang jelas tentang tugas ini."
          className="flex min-h-[520px] flex-col p-5 sm:p-8 lg:sticky lg:top-6"
          listClassName="mt-5 max-h-[420px] flex-1 space-y-4 overflow-y-auto pr-1"
          bubbleClassName="max-w-[85%]"
        />
      </div>
    </div>
  );
}
