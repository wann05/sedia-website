import AppError from './AppError.js';

/**
 * Memastikan nilai adalah bilangan bulat positif untuk parameter ID.
 */
export function idPositif(nilai, label = 'ID') {
  const teks = String(nilai ?? '').trim();
  if (!/^\d+$/.test(teks)) {
    throw new AppError(`${label} tidak valid`, 400, 'VALIDATION_ERROR');
  }
  const angka = Number(teks);
  if (!Number.isSafeInteger(angka) || angka <= 0) {
    throw new AppError(`${label} tidak valid`, 400, 'VALIDATION_ERROR');
  }
  return angka;
}

/**
 * Memastikan teks wajib diisi dan tidak melebihi batas karakter.
 */
export function teksWajib(nilai, label, maksKarakter) {
  const teks = String(nilai ?? '').trim();
  if (!teks) {
    throw new AppError(`${label} wajib diisi`, 400, 'VALIDATION_ERROR');
  }
  if (maksKarakter && teks.length > maksKarakter) {
    throw new AppError(`${label} maksimal ${maksKarakter} karakter`, 400, 'VALIDATION_ERROR');
  }
  return teks;
}

/**
 * Membersihkan teks opsional dan memeriksa batas panjang bila diisi.
 */
export function teksOpsional(nilai, label, maksKarakter) {
  if (nilai === undefined || nilai === null) return '';
  const teks = String(nilai).trim();
  if (maksKarakter && teks.length > maksKarakter) {
    throw new AppError(`${label} maksimal ${maksKarakter} karakter`, 400, 'VALIDATION_ERROR');
  }
  return teks;
}
