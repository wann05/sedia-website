import AppError from './AppError.js';

function keAwalMenitMs(nilai) {
  const d = new Date(nilai);
  d.setSeconds(0, 0);
  return d.getTime();
}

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

/**
 * Membandingkan dua tanggal sampai presisi menit karena input datetime-local tidak menyimpan detik.
 */
export function samaMenit(a, b) {
  if (!a || !b) return false;
  return keAwalMenitMs(a) === keAwalMenitMs(b);
}

/**
 * Memastikan deadline tugas tidak sebelum menit server saat ini.
 * Saat mengubah tugas, deadline lama yang tidak diganti tetap diizinkan.
 */
export function pastikanDeadlineTidakLampau(deadlineBaru, sekarang, deadlineLama = null) {
  if (deadlineLama && samaMenit(deadlineBaru, deadlineLama)) {
    return;
  }
  if (keAwalMenitMs(deadlineBaru) < keAwalMenitMs(sekarang)) {
    throw new AppError('Batas waktu tidak boleh sebelum waktu sekarang', 400, 'VALIDATION_ERROR');
  }
}
