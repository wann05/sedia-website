import { Users } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import Avatar from '../../../components/ui/Avatar';
import Badge from '../../../components/ui/Badge';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import LoadingBlock from '../../../components/ui/LoadingBlock';
import { useAnimasiAwal } from '../../../hooks/useAnimasiAwal';
import { getAnggotaKelasMahasiswa } from '../../../services/mahasiswaService';

export default function AnggotaTab({ idKelas }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const animasiAwal = useAnimasiAwal(!loading && Boolean(data?.mahasiswa?.length));

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await getAnggotaKelasMahasiswa(idKelas));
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
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat anggota kelas..." /></Card>;
  }
  if (error) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState icon={Users} title="Gagal memuat anggota" description={error.message || 'Coba muat ulang halaman.'} />
      </Card>
    );
  }

  return (
    <div className="anim-fade grid gap-5 lg:grid-cols-[minmax(0,320px),minmax(0,1fr)]">
      <Card className="p-6 sm:p-8">
        <p className="text-sm text-neutral-500">Dosen Pengampu</p>
        {data?.dosen?.length ? (
          <div className="mt-4 space-y-4">
            {data.dosen.map((dosen) => (
              <div key={dosen.id_dosen} className="flex items-start gap-3">
                <Avatar nama={dosen.nama} size="lg" />
                <div className="min-w-0">
                  <p className="font-medium text-neutral-900">{dosen.nama}</p>
                  <p className="mt-0.5 text-sm text-neutral-500">NIP {dosen.nip}</p>
                  <p className="mt-0.5 truncate text-sm text-neutral-500">{dosen.email}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-neutral-500">Belum ada dosen pengampu.</p>
        )}
      </Card>

      <Card className="p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-2xl font-semibold text-neutral-900">Mahasiswa</h2>
          <Badge>{data?.mahasiswa?.length ?? 0}</Badge>
        </div>
        {data?.mahasiswa?.length ? (
          <div className="mt-5 divide-y divide-neutral-200 rounded-2xl border border-neutral-200">
            {data.mahasiswa.map((mhs, index) => (
              <div
                key={mhs.id_mahasiswa}
                style={animasiAwal ? { '--stagger': Math.min(index, 7) } : undefined}
                className={`${animasiAwal ? 'anim-butir ' : ''}flex items-center gap-3 px-4 py-3 transition-colors duration-150 hover:bg-neutral-50/60`}
              >
                <Avatar nama={mhs.nama} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900">{mhs.nama}</p>
                  <p className="text-xs text-neutral-500">{mhs.nim} · Angkatan {mhs.angkatan}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-5 text-sm text-neutral-500">Belum ada mahasiswa di kelas ini.</p>
        )}
      </Card>
    </div>
  );
}
