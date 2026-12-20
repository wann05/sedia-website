import { useCallback, useMemo, useState, useEffect } from 'react';
import { getKelasDosen } from '../services/dosenService';
import { useAuth } from './useAuth';
import { KelasContext } from './kelasStore';

export default function KelasProvider({ children }) {
  const { user } = useAuth();
  const [daftarKelas, setDaftarKelas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    if (!user || user.role !== 'dosen') {
      setDaftarKelas([]);
      setLoading(false);
      return [];
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getKelasDosen();
      setDaftarKelas(data);
      return data;
    } catch (err) {
      setError(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    queueMicrotask(() => {
      refresh().catch(() => {});
    });
  }, [refresh]);

  const value = useMemo(
    () => ({ daftarKelas, loading, error, refresh }),
    [daftarKelas, loading, error, refresh],
  );

  return <KelasContext.Provider value={value}>{children}</KelasContext.Provider>;
}
