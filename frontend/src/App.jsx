import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ClassPicker from './components/kelas/ClassPicker';
import AuthProvider from './context/AuthContext';
import KelasProvider from './context/KelasContext';
import { useAuth } from './context/useAuth';
import DosenLayout from './layouts/DosenLayout';
import MahasiswaLayout from './layouts/MahasiswaLayout';
import DaftarPengumpulan from './pages/dosen/DaftarPengumpulan';
import DaftarTugas from './pages/dosen/DaftarTugas';
import DetailKelas from './pages/dosen/DetailKelas';
import DetailPengumpulan from './pages/dosen/DetailPengumpulan';
import ForumDiskusi from './pages/dosen/ForumDiskusi';
import ForumKelas from './pages/dosen/ForumKelas';
import FormMateri from './pages/dosen/FormMateri';
import KelolaKelas from './pages/dosen/KelolaKelas';
import KelolaMateri from './pages/dosen/KelolaMateri';
import Login from './pages/Login';
import DaftarKelas from './pages/mahasiswa/DaftarKelas';
import DetailKelasMahasiswa from './pages/mahasiswa/DetailKelas';
import DetailMateri from './pages/mahasiswa/DetailMateri';
import DetailTugas from './pages/mahasiswa/DetailTugas';
import RequireRole from './routes/RequireRole';

function RoleHome() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'mahasiswa' ? '/mahasiswa/kelas' : '/dosen/kelas'} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <KelasProvider>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<RoleHome />} />
            <Route element={<RequireRole role="dosen" />}>
              <Route element={<DosenLayout />}>
                <Route path="/dosen" element={<Navigate to="/dosen/kelas" replace />} />
                <Route path="/dosen/kelas" element={<KelolaKelas />} />
                <Route path="/dosen/kelas/:idKelas" element={<DetailKelas />} />
                <Route
                  path="/dosen/materi"
                  element={<ClassPicker judul="Kelola Materi" target={(id) => `/dosen/materi/${id}`} />}
                />
                <Route path="/dosen/materi/:idKelas" element={<KelolaMateri />} />
                <Route path="/dosen/materi/:idKelas/baru" element={<FormMateri />} />
                <Route path="/dosen/materi/:idKelas/:idMateri/edit" element={<FormMateri />} />
                <Route
                  path="/dosen/pengumpulan"
                  element={<ClassPicker judul="Pengumpulan Tugas" target={(id) => `/dosen/pengumpulan/${id}`} />}
                />
                <Route path="/dosen/pengumpulan/:idKelas" element={<DaftarTugas />} />
                <Route path="/dosen/pengumpulan/:idKelas/:idMateri" element={<DaftarPengumpulan />} />
                <Route path="/dosen/pengumpulan/:idKelas/:idMateri/:idMahasiswa" element={<DetailPengumpulan />} />
                <Route path="/dosen/forum" element={<ForumDiskusi />} />
                <Route path="/dosen/forum/:idKelas" element={<ForumKelas />} />
              </Route>
            </Route>
            <Route element={<RequireRole role="mahasiswa" />}>
              <Route element={<MahasiswaLayout />}>
                <Route path="/mahasiswa" element={<Navigate to="/mahasiswa/kelas" replace />} />
                <Route path="/mahasiswa/kelas" element={<DaftarKelas />} />
                <Route path="/mahasiswa/kelas/:idKelas" element={<DetailKelasMahasiswa />} />
                <Route path="/mahasiswa/materi/:idMateri" element={<DetailMateri />} />
                <Route path="/mahasiswa/tugas/:idMateri" element={<DetailTugas />} />
              </Route>
            </Route>
            <Route path="*" element={<RoleHome />} />
          </Routes>
        </KelasProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
