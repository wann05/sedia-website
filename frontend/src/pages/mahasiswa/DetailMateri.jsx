import { Download, FileText } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Avatar from '../../components/ui/Avatar';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import TombolKembali from '../../components/ui/TombolKembali';
import { unduhBerkas } from '../../services/api';
import { getMateriMahasiswa } from '../../services/mahasiswaService';
import { formatTanggalWaktu } from '../../utils/format';

export default function DetailMateri() {
  const { idMateri } = useParams();
  const [materi, setMateri] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadError, setDownloadError] = useState('');

  const handleUnduh = async (file) => {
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
      setMateri(await getMateriMahasiswa(idMateri));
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

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat materi..." /></Card>;
  }
  if (error || !materi) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState icon={FileText} title="Materi tidak tersedia" description={error?.message || 'Materi tidak ditemukan.'} />
      </Card>
    );
  }

  return (
    <div className="anim-fade space-y-5">
      <Card className="p-5 sm:p-8">
        <div className="flex items-start gap-3">
          <TombolKembali fallback={`/mahasiswa/kelas/${materi.id_kelas}?tab=semua`} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-600">Materi</span>
              <span className="text-sm text-neutral-500">Dibuat {formatTanggalWaktu(materi.created_at)}</span>
            </div>
            <h1 className="mt-4 text-2xl font-semibold text-neutral-900 sm:text-3xl">{materi.judul}</h1>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-neutral-600">{materi.deskripsi || '-'}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 border-t border-neutral-200 pt-5">
          <Avatar nama={materi.dosen?.nama} />
          <div>
            <p className="text-sm font-medium text-neutral-900">{materi.dosen?.nama || '-'}</p>
            <p className="text-xs text-neutral-500">Dosen Pengampu · NIP {materi.dosen?.nip || '-'}</p>
          </div>
        </div>
      </Card>

      <Card className="p-5 sm:p-8">
        <h2 className="text-2xl font-semibold text-neutral-900">Lampiran Materi</h2>
        <div className="mt-5 divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
          {materi.lampiran?.length ? (
            materi.lampiran.map((file) => (
              <div key={file.id_file} className="flex items-center gap-3 px-4 py-3">
                <FileText size={16} className="shrink-0 text-neutral-400" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm text-neutral-800">{file.nama_file}</span>
                <Button variant="secondary" size="sm" onClick={() => handleUnduh(file)} aria-label={`Unduh ${file.nama_file}`}>
                  <Download size={14} aria-hidden="true" />
                  Unduh
                </Button>
              </div>
            ))
          ) : (
            <p className="px-4 py-5 text-sm text-neutral-500">Tidak ada lampiran.</p>
          )}
        </div>
        {downloadError ? <p className="anim-fade mt-4 rounded-xl border border-neutral-900 bg-neutral-50 px-3 py-2 text-sm text-neutral-900">{downloadError}</p> : null}
      </Card>
    </div>
  );
}
