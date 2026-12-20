import { Download, FileText, MessageSquare } from 'lucide-react';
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
  getDetailPengumpulan,
  getKomentarPribadi,
  kirimKomentarPribadi,
  simpanPenilaian,
} from '../../services/dosenService';
import { buatSocket, tambahPesanUnik } from '../../services/socket';
import { formatTanggalWaktu, statusPengumpulan } from '../../utils/format';

export default function DetailPengumpulan() {
  const { idKelas, idMateri, idMahasiswa } = useParams();
  const { user } = useAuth();
  const [detail, setDetail] = useState(null);
  const [komentar, setKomentar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingNilai, setEditingNilai] = useState(false);
  const [nilaiForm, setNilaiForm] = useState('');
  const [catatanForm, setCatatanForm] = useState('');
  const [nilaiError, setNilaiError] = useState('');
  const [downloadError, setDownloadError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState('');

  const handleUnduhBerkas = async (file) => {
    if (import.meta.env.VITE_USE_MOCK !== 'false') return;
    setDownloadError('');
    try {
      await unduhBerkas(`/lampiran/pengumpulan/${file.id_file ?? file.id_lampiran}`, file.nama_file);
    } catch (err) {
      setDownloadError(err.message || 'Berkas tidak tersedia di server');
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [data, pesan] = await Promise.all([
        getDetailPengumpulan(idMateri, idMahasiswa),
        getKomentarPribadi(idMateri, idMahasiswa),
      ]);
      setDetail(data);
      setKomentar(pesan);
      const sudahDinilai = data.nilai != null;
      setEditingNilai(!sudahDinilai);
      setNilaiForm(sudahDinilai ? String(data.nilai) : '');
      setCatatanForm(data.catatan_dosen || '');
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [idMateri, idMahasiswa]);

  useEffect(() => {
    queueMicrotask(() => {
      loadData().catch(() => {});
    });
  }, [loadData]);

  const siapSocket = Boolean(detail);

  useEffect(() => {
    if (!siapSocket) return undefined;
    const socket = buatSocket();
    if (!socket) return undefined;

    let aktif = true;
    let pernahTersambung = false;

    const saatTersambung = () => {
      socket.emit('komentar:gabung', { idMateri, idMahasiswa });
      if (pernahTersambung) {
        getKomentarPribadi(idMateri, idMahasiswa)
          .then((daftar) => {
            if (!aktif) return;
            setKomentar((prev) => daftar.reduce((acc, item) => tambahPesanUnik(acc, item, 'id_komentar'), prev));
          })
          .catch(() => {});
      }
      pernahTersambung = true;
    };

    const terimaKomentar = (pesanBaru) => {
      if (
        Number(pesanBaru?.id_materi) !== Number(idMateri) ||
        Number(pesanBaru?.id_mahasiswa) !== Number(idMahasiswa)
      ) {
        return;
      }
      setKomentar((prev) => tambahPesanUnik(prev, pesanBaru, 'id_komentar'));
    };

    socket.on('connect', saatTersambung);
    socket.on('komentar:pesan', terimaKomentar);

    return () => {
      aktif = false;
      socket.emit('komentar:keluar', { idMateri, idMahasiswa });
      socket.off('connect', saatTersambung);
      socket.off('komentar:pesan', terimaKomentar);
      socket.disconnect();
    };
  }, [siapSocket, idMateri, idMahasiswa]);

  const handleSimpanNilai = async () => {
    const valid =
      /^\d{1,3}(\.\d{1,2})?$/.test(nilaiForm) &&
      Number(nilaiForm) >= 0 &&
      Number(nilaiForm) <= 100;
    if (!valid) {
      setNilaiError('Nilai wajib diisi antara 0 sampai 100 (maksimal 2 angka desimal).');
      return;
    }
    setNilaiError('');
    setActionLoading(true);
    setActionError('');
    try {
      const hasil = await simpanPenilaian(detail.id_pengumpulan, {
        nilai: nilaiForm,
        catatan_dosen: catatanForm,
      });
      setDetail((prev) => ({
        ...prev,
        nilai: hasil?.nilai ?? Number(nilaiForm),
        catatan_dosen: hasil?.catatan_dosen ?? catatanForm,
        dinilai_pada: hasil?.dinilai_pada ?? new Date().toISOString(),
      }));
      setEditingNilai(false);
    } catch (err) {
      setActionError(err.message || 'Gagal menyimpan nilai.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleKirimBalasan = async (isi) => {
    if (!isi || actionLoading) return;
    setActionLoading(true);
    setActionError('');
    try {
      const pesan = await kirimKomentarPribadi(idMateri, idMahasiswa, isi);
      setKomentar((prev) => tambahPesanUnik(prev, pesan, 'id_komentar'));
    } catch (err) {
      setActionError(err.message || 'Gagal mengirim komentar.');
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat pengumpulan..." /></Card>;
  }

  if (error || !detail) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState title="Pengumpulan tidak ditemukan" description={error?.message || 'Data pengumpulan tidak tersedia.'} />
      </Card>
    );
  }

  const sudahMengumpulkan = detail.status === 'dikumpulkan';
  const sudahDraft = detail.status === 'draft';
  const sudahDinilai = detail.nilai != null;

  return (
    <div className="anim-fade grid gap-5 lg:grid-cols-2">
      <div className="min-w-0 space-y-5">
        <Card className="p-6 sm:p-8">
          <div className="flex items-start gap-3 sm:gap-4">
            <TombolKembali fallback={`/dosen/pengumpulan/${idKelas}/${idMateri}`} />
            <Avatar nama={detail.nama} size="lg" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-neutral-900">{detail.nama}</p>
              <p className="mt-0.5 text-sm text-neutral-500">{detail.nim}</p>
            </div>
          </div>
          <div className="mt-6 space-y-3 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-neutral-500">Tugas</span>
              <span className="text-right text-neutral-900">{detail.materi?.judul}</span>
            </div>
            {sudahMengumpulkan ? (
              <>
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-neutral-500">Waktu pengumpulan</span>
                  <span className="text-neutral-900">{formatTanggalWaktu(detail.waktu_pengumpulan)}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-neutral-500">Status waktu</span>
                  <StatusBadge status={statusPengumpulan(detail.waktu_pengumpulan, detail.materi?.deadline)} />
                </div>
              </>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-neutral-500">Status</span>
                <StatusBadge
                  status={sudahDraft ? 'draft' : 'belum_dikumpulkan'}
                  label={sudahDraft ? 'Draft' : 'Belum mengumpulkan'}
                />
              </div>
            )}
          </div>
          <div className="mt-6 border-t border-neutral-200 pt-5">
            {sudahMengumpulkan || sudahDraft ? (
              <>
                <p className="text-sm font-medium text-neutral-800">Catatan Mahasiswa</p>
                <p className="mt-2 text-sm leading-6 text-neutral-600">{detail.catatan_mahasiswa || '-'}</p>
              </>
            ) : (
              <p className="text-sm leading-6 text-neutral-500">Mahasiswa belum mengumpulkan tugas ini.</p>
            )}
          </div>
        </Card>

        {sudahMengumpulkan ? (
          <>
            <Card className="p-6 sm:p-8">
              <h2 className="text-2xl font-semibold text-neutral-900">Berkas Dikumpulkan</h2>
              <div className="mt-5 divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
                {detail.lampiran.length === 0 ? (
                  <p className="px-4 py-5 text-sm text-neutral-500">Tidak ada berkas.</p>
                ) : (
                  detail.lampiran.map((file) => (
                    <div key={file.id_file} className="flex items-center gap-3 px-4 py-3">
                      <FileText size={16} className="shrink-0 text-neutral-400" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">{file.nama_file}</span>
                      <Button variant="secondary" size="sm" onClick={() => handleUnduhBerkas(file)} aria-label={`Unduh ${file.nama_file}`}>
                        <Download size={14} aria-hidden="true" />
                        Unduh
                      </Button>
                    </div>
                  ))
                )}
              </div>
              {downloadError ? <p className="anim-fade mt-4 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{downloadError}</p> : null}
            </Card>

            <Card className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-2xl font-semibold text-neutral-900">Penilaian</h2>
                {sudahDinilai && !editingNilai ? (
                  <Button variant="secondary" size="sm" onClick={() => setEditingNilai(true)}>Ubah Nilai</Button>
                ) : null}
              </div>

              {sudahDinilai && !editingNilai ? (
                <div className="mt-5 space-y-3 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-neutral-500">Nilai</span>
                    <span className="font-semibold text-neutral-900">{detail.nilai}</span>
                  </div>
                  <div>
                    <span className="text-neutral-500">Catatan dosen</span>
                    <p className="mt-1 leading-6 text-neutral-800">{detail.catatan_dosen || '-'}</p>
                  </div>
                </div>
              ) : (
                <div className="mt-5 space-y-5">
                  <div>
                    <label htmlFor="nilai" className="mb-1.5 block text-sm font-medium text-neutral-800">Nilai</label>
                    <input
                      id="nilai"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={nilaiForm}
                      onChange={(e) => {
                        setNilaiForm(e.target.value);
                        setNilaiError('');
                      }}
                      placeholder="0 - 100"
                      className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-neutral-900/5 ${
                        nilaiError ? 'border-neutral-900' : 'border-neutral-200 focus:border-neutral-400'
                      }`}
                    />
                    {nilaiError ? <p className="anim-fade mt-1 text-xs text-neutral-900">{nilaiError}</p> : null}
                  </div>
                  <div>
                    <label htmlFor="catatan_dosen" className="mb-1.5 block text-sm font-medium text-neutral-800">Catatan Dosen</label>
                    <textarea
                      id="catatan_dosen"
                      rows={4}
                      value={catatanForm}
                      onChange={(e) => setCatatanForm(e.target.value)}
                      placeholder="Opsional"
                      className="w-full resize-y rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 transition-colors duration-200 focus:border-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/5"
                    />
                  </div>
                  <Button onClick={handleSimpanNilai} className="min-w-[132px]" disabled={actionLoading}>
                    {actionLoading ? 'Menyimpan...' : 'Simpan Nilai'}
                  </Button>
                </div>
              )}
              <p className="mt-5 text-xs leading-5 text-neutral-500">
                Setelah dinilai, mahasiswa tidak dapat membatalkan pengumpulan.
              </p>
            </Card>
          </>
        ) : null}
      </div>

      <ChatThread
        messages={komentar}
        currentUserId={user?.id_user}
        onSend={handleKirimBalasan}
        sending={actionLoading}
        error={actionError}
        errorPlacement="after-list"
        icon={MessageSquare}
        title="Komentar Pribadi"
        description={`Percakapan dengan ${detail.nama} pada tugas ini.`}
        fieldId="balasan"
        fieldLabel="Balasan"
        placeholder="Tulis balasan..."
        sendLabel="Kirim"
        emptyTitle="Belum ada komentar"
        emptyDescription="Mulai percakapan dengan mahasiswa."
        className="flex min-h-[520px] flex-col p-6 sm:p-8"
        listClassName="mt-5 max-h-[420px] flex-1 space-y-4 overflow-y-auto pr-1"
        headerClassName="pb-0"
        footerClassName="mt-5 border-t border-neutral-200 pt-5"
        bubbleClassName="max-w-[85%]"
      />
    </div>
  );
}
