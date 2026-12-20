import { MessagesSquare } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import ChatThread from '../../../components/chat/ChatThread';
import Badge from '../../../components/ui/Badge';
import Card from '../../../components/ui/Card';
import EmptyState from '../../../components/ui/EmptyState';
import LoadingBlock from '../../../components/ui/LoadingBlock';
import { useAuth } from '../../../context/useAuth';
import { getPesanForumMahasiswa, kirimPesanForumMahasiswa } from '../../../services/mahasiswaService';
import { buatSocketForum, tambahPesanUnik } from '../../../services/socket';

export default function ForumTab({ idKelas, jumlahAnggota = 0 }) {
  const { user } = useAuth();
  const [pesan, setPesan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPesan(await getPesanForumMahasiswa(idKelas));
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
    const socket = buatSocketForum();
    if (!socket) return undefined;

    const gabungRoom = () => {
      socket.emit('forum:gabung', idKelas);
    };

    const terimaPesan = (pesanBaru) => {
      if (Number(pesanBaru?.id_kelas) !== Number(idKelas)) return;
      setPesan((prev) => tambahPesanUnik(prev, pesanBaru));
    };

    socket.on('connect', gabungRoom);
    socket.on('forum:pesan', terimaPesan);

    return () => {
      socket.emit('forum:keluar', idKelas);
      socket.off('connect', gabungRoom);
      socket.off('forum:pesan', terimaPesan);
      socket.disconnect();
    };
  }, [idKelas]);

  const handleKirim = async (isi) => {
    setActionError('');
    try {
      const baru = await kirimPesanForumMahasiswa(idKelas, isi);
      setPesan((prev) => tambahPesanUnik(prev, baru));
    } catch (err) {
      setActionError(err.message || 'Gagal mengirim pesan.');
      throw err;
    }
  };

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat forum diskusi..." /></Card>;
  }
  if (error) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState icon={MessagesSquare} title="Gagal memuat forum" description={error.message || 'Coba muat ulang halaman.'} />
      </Card>
    );
  }

  return (
    <ChatThread
      messages={pesan}
      currentUserId={user.id_user}
      onSend={handleKirim}
      error={actionError}
      icon={MessagesSquare}
      header={(
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-neutral-900">Forum Diskusi</h2>
            <p className="mt-1 text-sm text-neutral-500">Diskusi bersama dosen dan teman sekelas.</p>
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            Anggota
            <Badge>{jumlahAnggota}</Badge>
          </div>
        </div>
      )}
      fieldId="isi_pesan_mahasiswa"
      fieldLabel="Tulis pesan"
      hideFieldLabel
      placeholder="Tulis pesan... Enter untuk kirim, Shift+Enter untuk baris baru"
      showSendIcon
      kirimDenganEnter
      showDateSeparator
      timeFormat="jam"
      emptyTitle="Belum ada pesan"
      emptyDescription="Jadilah yang pertama berdiskusi di kelas ini."
      className="anim-fade flex min-h-[520px] flex-col p-5 sm:p-8"
      listClassName="min-h-[320px] flex-1 space-y-4 overflow-y-auto py-6 pr-1"
      headerClassName="border-b border-neutral-200 pb-5"
      footerClassName="border-t border-neutral-200 pt-5"
      bubbleClassName="max-w-[82%] sm:max-w-[70%]"
    />
  );
}
