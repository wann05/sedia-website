import { BookOpen, ClipboardCheck, MessagesSquare, School } from 'lucide-react';
import { useState } from 'react';
import { useKelas } from '../../context/useKelas';
import FormKelasModal from '../kelas/FormKelasModal';
import Sidebar from './Sidebar';

const menuItems = [
  { label: 'Kelola Kelas', to: '/dosen/kelas', icon: School },
  { label: 'Kelola Materi', to: '/dosen/materi', icon: BookOpen },
  { label: 'Pengumpulan Tugas', to: '/dosen/pengumpulan', icon: ClipboardCheck },
  { label: 'Forum Diskusi', to: '/dosen/forum', icon: MessagesSquare },
];

export default function SidebarDosen({ onTutupDrawer }) {
  const { daftarKelas } = useKelas();
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <Sidebar
        menuItems={menuItems}
        kelasList={daftarKelas}
        onTambahKelas={() => setModalOpen(true)}
        onTutupDrawer={onTutupDrawer}
      />
      <FormKelasModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
