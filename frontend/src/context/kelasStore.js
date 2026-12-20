import { createContext, useContext } from 'react';

export const KelasContext = createContext(null);

export function useKelas() {
  const ctx = useContext(KelasContext);
  if (!ctx) throw new Error('useKelas harus dipakai di dalam KelasProvider');
  return ctx;
}
