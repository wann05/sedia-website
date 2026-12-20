import { MessagesSquare } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import ChatThread from '../../components/chat/ChatThread';
import Badge from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import LoadingBlock from '../../components/ui/LoadingBlock';
import TombolKembali from '../../components/ui/TombolKembali';
import { useAuth } from '../../context/useAuth';
import { getDetailKelas, getPesanForum, kirimPesanForum } from '../../services/dosenService';
import { buatSocketForum, tambahPesanUnik } from '../../services/socket';

export default function ForumKelas() {
  const { idKelas } = useParams();
  const { user } = useAuth();
  const [kelas, setKelas] = useState(null);
  const [pesan, setPesan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [detail, daftarPesan] = await Promise.all([
        getDetailKelas(idKelas),
        getPesanForum(idKelas),
      ]);
      setKelas(detail);
      setPesan(daftarPesan);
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
      const baru = await kirimPesanForum(idKelas, isi);
      setPesan((prev) => tambahPesanUnik(prev, baru));
    } catch (err) {
      setActionError(err.message || 'Gagal mengirim pesan.');
      throw err;
    }
  };

  if (loading) {
    return <Card className="p-6 sm:p-8"><LoadingBlock label="Memuat forum diskusi..." /></Card>;
  }

  if (error || !kelas) {
    return (
      <Card className="p-6 sm:p-8">
        <EmptyState
          icon={MessagesSquare}
          title="Gagal memuat forum"
          description={error?.message || 'Kelas tidak ditemukan.'}
        />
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
          <div className="flex items-start gap-3">
            <TombolKembali fallback="/dosen/forum" />
            <div>
              <h1 className="text-2xl font-semibold text-neutral-900">{kelas.nama_kelas}</h1>
              <p className="mt-1 text-sm text-neutral-500">Forum Diskusi</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            Anggota
            <Badge>{kelas.jumlah_anggota ?? 0}</Badge>
          </div>
        </div>
      )}
      fieldId="isi_pesan"
      fieldLabel="Tulis pesan"
      hideFieldLabel
      placeholder="Tulis pesan... Enter untuk kirim, Shift+Enter untuk baris baru"
      sendLabel="Kirim"
      showSendIcon
      kirimDenganEnter
      showDateSeparator
      timeFormat="jam"
      emptyTitle="Belum ada pesan"
      emptyDescription="Jadilah yang pertama berdiskusi di kelas ini."
      className="anim-fade flex min-h-[calc(100vh-9rem)] flex-col p-5 sm:p-8"
      listClassName="min-h-[320px] flex-1 space-y-4 overflow-y-auto py-6 pr-1"
      headerClassName="border-b border-neutral-200 pb-5"
      footerClassName="border-t border-neutral-200 pt-5"
      bubbleClassName="max-w-[82%] sm:max-w-[70%]"
    />
  );
}
