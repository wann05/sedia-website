import multer from 'multer';
import AppError from '../utils/AppError.js';

function galatMulter(err) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return new AppError('Ukuran berkas terlalu besar', 400, 'VALIDATION_ERROR');
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return new AppError('Maksimal lima berkas per permintaan', 400, 'VALIDATION_ERROR');
    }
    return new AppError('Berkas tidak valid', 400, 'VALIDATION_ERROR');
  }
  return null;
}

function galatMySQL(err) {
  const aturan = {
    ER_DUP_ENTRY: [409, 'Data sudah digunakan'],
    ER_NO_REFERENCED_ROW_2: [400, 'Data terkait tidak ditemukan'],
    ER_ROW_IS_REFERENCED_2: [409, 'Data masih digunakan oleh data lain'],
    ER_CHECK_CONSTRAINT_VIOLATED: [400, 'Data tidak memenuhi aturan yang ditentukan'],
  };
  const hasil = aturan[err.code];
  return hasil ? new AppError(hasil[1], hasil[0], err.code) : null;
}

export default function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }

  const galat = galatMulter(err) || galatMySQL(err) || err;
  const status = galat.status && galat.status >= 400 && galat.status < 600
    ? galat.status
    : 500;
  const pesan = status === 500 && !galat.isOperational
    ? 'Terjadi kesalahan pada server'
    : galat.pesan || 'Terjadi kesalahan pada server';

  if (status >= 500) {
    console.error('Galat server:', galat.code || 'tidak diketahui');
  }

  res.status(status).json({ pesan });
}
