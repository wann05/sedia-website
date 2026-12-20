import MateriListMahasiswa from '../../../components/kelas/MateriListMahasiswa';
import EmptyState from '../../../components/ui/EmptyState';
import { ClipboardList } from 'lucide-react';

export default function TugasTab({ items = [] }) {
  const tugas = items.filter((item) => item.tipe === 'tugas');
  if (tugas.length === 0) {
    return <EmptyState icon={ClipboardList} title="Belum ada tugas" description="Tugas akan muncul di sini setelah dosen membuatnya." />;
  }
  return <MateriListMahasiswa items={tugas} />;
}
