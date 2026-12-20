import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, '..');

dotenv.config({ path: path.resolve(rootDir, '.env'), quiet: true });

function bilanganBulat(value, label, minimum = 1) {
  const angka = Number(value);
  if (!Number.isInteger(angka) || angka < minimum) {
    throw new Error(`${label} harus berupa bilangan bulat minimal ${minimum}`);
  }
  return angka;
}

function url(value, label) {
  try {
    const parsed = new URL(String(value));
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error();
    return parsed.toString().replace(/\/$/, '');
  } catch {
    throw new Error(`${label} harus berupa URL http/https`);
  }
}

function wajib(nama) {
  const value = process.env[nama];
  if (value === undefined || String(value).trim() === '') {
    throw new Error(`Variabel ${nama} wajib diisi`);
  }
  return String(value).trim();
}

export const env = {
  ROOT_DIR: rootDir,
  PORT: bilanganBulat(wajib('PORT'), 'PORT', 1),
  DB_HOST: wajib('DB_HOST'),
  DB_PORT: bilanganBulat(process.env.DB_PORT || 3306, 'DB_PORT', 1),
  // DB_USERNAME dipertahankan dari konfigurasi lama sebagai cadangan.
  DB_USER: wajib('DB_USER' in process.env ? 'DB_USER' : 'DB_USERNAME'),
  DB_PASSWORD: process.env.DB_PASSWORD === undefined ? '' : String(process.env.DB_PASSWORD),
  DB_NAME: wajib('DB_NAME'),
  JWT_SECRET: wajib('JWT_SECRET'),
  JWT_EXPIRES_IN: wajib('JWT_EXPIRES_IN'),
  FRONTEND_URL: url(wajib('FRONTEND_URL'), 'FRONTEND_URL'),
  UPLOAD_DIR: wajib('UPLOAD_DIR'),
  MAX_FILE_MB: bilanganBulat(wajib('MAX_FILE_MB'), 'MAX_FILE_MB', 1),
};

if (env.PORT > 65535) {
  throw new Error('PORT maksimal 65535');
}
if (env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET minimal 32 karakter');
}
