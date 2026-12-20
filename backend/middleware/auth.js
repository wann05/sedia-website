import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import AppError from '../utils/AppError.js';

function tokenDariHeader(req) {
  const header = String(req.headers.authorization || '');
  const [skema, token] = header.split(' ');
  if (skema?.toLowerCase() !== 'bearer' || !token) {
    throw new AppError('Token tidak ditemukan', 401, 'UNAUTHENTICATED');
  }
  return token;
}

export function verifyToken(req, res, next) {
  try {
    const token = tokenDariHeader(req);
    let payload;

    try {
      payload = jwt.verify(token, env.JWT_SECRET);
    } catch (err) {
      const pesan = err.name === 'TokenExpiredError'
        ? 'Token kedaluwarsa'
        : 'Token tidak valid';
      throw new AppError(pesan, 401, 'UNAUTHENTICATED');
    }

    if (!payload || !payload.id_user || !['dosen', 'mahasiswa'].includes(payload.role)) {
      throw new AppError('Token tidak valid', 401, 'UNAUTHENTICATED');
    }
    if (payload.role === 'dosen' && !payload.id_dosen) {
      throw new AppError('Token tidak valid', 401, 'UNAUTHENTICATED');
    }
    if (payload.role === 'mahasiswa' && !payload.id_mahasiswa) {
      throw new AppError('Token tidak valid', 401, 'UNAUTHENTICATED');
    }

    req.user = payload;
    next();
  } catch (err) {
    next(err);
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      next(new AppError('Akses ditolak', 403, 'FORBIDDEN'));
      return;
    }
    next();
  };
}
