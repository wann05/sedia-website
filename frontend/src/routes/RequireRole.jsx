import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function RequireRole({ role }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (role && user.role !== role) {
    const home = user.role === 'mahasiswa' ? '/mahasiswa/kelas' : '/dosen/kelas';
    return <Navigate to={home} replace />;
  }

  return <Outlet />;
}
