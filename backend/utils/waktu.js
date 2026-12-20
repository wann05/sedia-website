import AppError from './AppError.js';

/**
 * Mengubah nilai tanggal (ISO string / Date) menjadi objek Date valid
 * agar mysql2 (timezone: 'local') menyimpannya sesuai waktu server MySQL.
 */
export function parseTanggalWajib(nilai, label = 'Tanggal') {
  if (nilai === undefined || nilai === null || String(nilai).trim() === '') {
    throw new AppError(`${label} wajib diisi`, 400, 'VALIDATION_ERROR');
  }

  const tanggal = nilai instanceof Date ? new Date(nilai.getTime()) : new Date(String(nilai).trim());
  if (Number.isNaN(tanggal.getTime())) {
    throw new AppError(`Format ${label.toLowerCase()} tidak valid`, 400, 'VALIDATION_ERROR');
  }
  return tanggal;
}
