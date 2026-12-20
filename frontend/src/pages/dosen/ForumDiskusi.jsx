import ClassPicker from '../../components/kelas/ClassPicker';

export default function ForumDiskusi() {
  return <ClassPicker judul="Forum Diskusi" target={(id) => `/dosen/forum/${id}`} />;
}
