import fs from 'node:fs/promises';
import path from 'node:path';
import { namaFileAman, uploadDir } from '../config/upload.js';
import AppError from '../utils/AppError.js';

/**
 * Mengubah URL relatif berkas di database menjadi path absolut yang aman di dalam uploadDir.
 */
export function resolveAmanDiUploadDir(urlRelatif) {
  const teks = String(urlRelatif || '')
    .replaceAll('\\', '/')
    .replace(/^\/+/, '')
    .replace(/^uploads\//, '');

  if (!teks) return null;

  const target = path.resolve(uploadDir, teks);
  const batas = uploadDir.endsWith(path.sep) ? uploadDir : `${uploadDir}${path.sep}`;
  if (!target.startsWith(batas)) {
    return null;
  }
  return target;
}

/**
 * Membuat nilai kolom url (maksimal 255 karakter) dan nama_file bersih untuk disimpan di DB.
 */
export function metadataBerkasMulter(file) {
  return {
    nama_file: namaFileAman(file.originalname),
    url: `uploads/${file.filename}`,
  };
}

/**
 * Menghapus daftar path fisik atau URL berkas dari disk.
 * Kegagalan hapus (misalnya berkas sudah hilang) dicatat agar tidak membatalkan operasi utama.
 */
export async function hapusDaftarBerkas(daftarUrl = []) {
  for (const item of daftarUrl) {
    const target = resolveAmanDiUploadDir(item);
    if (!target) continue;
    try {
      await fs.unlink(target);
    } catch (err) {
      if (err.code !== 'ENOENT') {
        console.error('Gagal menghapus berkas dari disk:', err.code || err.message);
      }
    }
  }
}

/**
 * Menghapus berkas yang baru diunggah Multer jika validasi atau proses database gagal.
 */
export async function hapusBerkasReq(files = []) {
  if (!Array.isArray(files) || files.length === 0) return;
  for (const file of files) {
    if (!file?.path) continue;
    try {
      await fs.unlink(file.path);
    } catch (err) {
      if (err.code !== 'ENOENT') {
        console.error('Gagal membersihkan berkas unggahan:', err.code || err.message);
      }
    }
  }
}

/**
 * Mengirim berkas untuk diunduh setelah memastikan berkas tersedia di disk.
 */
export async function kirimUnduhan(res, urlRelatif, namaFileAsli) {
  const target = resolveAmanDiUploadDir(urlRelatif);
  if (!target) {
    throw new AppError('Berkas tidak ditemukan', 404, 'NOT_FOUND');
  }

  try {
    await fs.access(target);
  } catch {
    throw new AppError('Berkas tidak tersedia di server', 404, 'NOT_FOUND');
  }

  const namaUnduhan = namaFileAman(namaFileAsli);
  return new Promise((resolve, reject) => {
    res.download(target, namaUnduhan, (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}
