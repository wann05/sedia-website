import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import LoadingBlock from '../components/ui/LoadingBlock';
import { getMe, login as loginRequest } from '../services/authService';
import { AuthContext } from './authStore';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const STORAGE_KEY = 'sedia_user';

function userTersimpan() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.role === 'dosen' || parsed?.role === 'mahasiswa' ? parsed : null;
  } catch {
    return null;
  }
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (USE_MOCK ? userTersimpan() : null));
  const [checkingAuth, setCheckingAuth] = useState(() => !USE_MOCK && Boolean(localStorage.getItem('token')));
  const navigate = useNavigate();

  useEffect(() => {
    if (USE_MOCK || !checkingAuth) return undefined;
    let aktif = true;

    async function muatProfil() {
      try {
        const profil = await getMe();
        if (!aktif) return;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(profil));
        setUser(profil);
      } catch {
        if (!aktif) return;
        localStorage.removeItem('token');
        localStorage.removeItem(STORAGE_KEY);
        setUser(null);
      } finally {
        if (aktif) setCheckingAuth(false);
      }
    }

    muatProfil();
    return () => {
      aktif = false;
    };
  }, [checkingAuth]);

  const login = useCallback(async (credentials) => {
    const { token, user: profil } = await loginRequest(credentials);
    localStorage.setItem('token', token);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profil));
    setUser(profil);
    return profil;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    navigate('/login', { replace: true });
  }, [navigate]);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: !!user,
      login,
      logout,
    }),
    [user, login, logout],
  );

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-100 p-6">
        <LoadingBlock label="Memeriksa sesi..." />
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
