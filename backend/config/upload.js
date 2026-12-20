import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { env } from './env.js';
import AppError from '../utils/AppError.js';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, '..');
export const uploadDir = path.resolve(rootDir, env.UPLOAD_DIR);

fs.mkdirSync(uploadDir, { recursive: true });

const ekstensiDiizinkan = new Set([
  'pdf', 'doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx',
  'zip', 'txt', 'png', 'jpg', 'jpeg', 'sql', 'drawio',
]);

export function ekstensiBerkas(namaAsli) {
  return path.extname(String(namaAsli || '')).slice(1).toLowerCase();
}

export function namaFileAman(namaAsli) {
  const nama = path.basename(String(namaAsli || ''));
  const bersih = nama.replace(/[^\w.\-() ]/g, '_').replace(/\s+/g, ' ').trim();
  return (bersih || 'berkas').slice(0, 100);
}

export function pathBerkas(namaRelatif) {
  const nama = path.basename(String(namaRelatif || ''));
  return path.resolve(uploadDir, nama);
}

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, uploadDir),
  filename: (req, file, callback) => {
    const ekstensi = ekstensiBerkas(file.originalname);
    callback(null, `${crypto.randomUUID()}.${ekstensi}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: env.MAX_FILE_MB * 1024 * 1024,
    files: 5,
  },
  fileFilter: (req, file, callback) => {
    if (!ekstensiDiizinkan.has(ekstensiBerkas(file.originalname))) {
      callback(new AppError('Ekstensi berkas tidak diizinkan', 400, 'VALIDATION_ERROR'));
      return;
    }
    callback(null, true);
  },
});

export default upload;
