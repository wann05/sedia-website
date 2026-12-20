import { useEffect, useState } from 'react';

// Menjalankan animasi daftar bertahap hanya saat pertama kali tampil setelah data siap, bukan saat difilter atau diperbarui.
export function useAnimasiAwal(siap = true, durasiMs = 500) {
  const [aktif, setAktif] = useState(true);

  useEffect(() => {
    if (!siap) return undefined;
    const timer = window.setTimeout(() => setAktif(false), durasiMs);
    return () => window.clearTimeout(timer);
  }, [siap, durasiMs]);

  return aktif;
}
