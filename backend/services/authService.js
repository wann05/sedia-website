import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import {
  cariProfilDosen,
  cariProfilMahasiswa,
  cariUserByEmail,
  cariUserById,
} from '../models/penggunaModel.js';
import AppError from '../utils/AppError.js';

function normalisasiEmail(nilai) {
  return String(nilai || '').trim().toLowerCase();
}

function validasiLogin(body = {}) {
  const email = normalisasiEmail(body.email);
  const password = String(body.password || '');
  const roleMentah = body.role === undefined ? '' : String(body.role).trim().toLowerCase();

  if (!email) throw new AppError('Email wajib diisi', 400, 'VALIDATION_ERROR');
  if (!password.trim()) throw new AppError('Kata sandi wajib diisi', 400, 'VALIDATION_ERROR');
  if (roleMentah && !['dosen', 'mahasiswa'].includes(roleMentah)) {
    throw new AppError('Peran tidak valid', 400, 'VALIDATION_ERROR');
  }

  return { email, password, role: roleMentah || null };
}

async function profilUser(user) {
  if (user.role === 'dosen') {
    const profil = await cariProfilDosen(user.id_user);
    if (!profil) throw new AppError('Akun dosen tidak ditemukan', 403, 'FORBIDDEN');
    return {
      id_user: user.id_user,
      role: user.role,
      id_dosen: profil.id_dosen,
      nama: profil.nama,
      email: profil.email,
      nip: profil.nip,
    };
  }

  const profil = await cariProfilMahasiswa(user.id_user);
  if (!profil) throw new AppError('Akun mahasiswa tidak ditemukan', 403, 'FORBIDDEN');
  return {
    id_user: user.id_user,
    role: user.role,
    id_mahasiswa: profil.id_mahasiswa,
    nama: profil.nama,
    email: profil.email,
    nim: profil.nim,
    angkatan: profil.angkatan,
  };
}

function buatToken(user) {
  const payload = { id_user: user.id_user, role: user.role };
  if (user.id_dosen) payload.id_dosen = user.id_dosen;
  if (user.id_mahasiswa) payload.id_mahasiswa = user.id_mahasiswa;
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export async function login(body) {
  const { email, password, role } = validasiLogin(body);
  const user = await cariUserByEmail(email);

  // Gunakan pesan galat yang sama untuk email, peran, atau kata sandi salah agar akun tidak bocor.
  if (!user || (role && user.role !== role) || !(await bcrypt.compare(password, user.password_hash))) {
    throw new AppError('Email atau kata sandi salah', 401, 'UNAUTHENTICATED');
  }

  const profil = await profilUser(user);
  return { token: buatToken(profil), user: profil };
}

export async function profilDariToken(payload) {
  const user = await cariUserById(payload.id_user);
  if (!user || user.role !== payload.role) {
    throw new AppError('Token tidak valid', 401, 'UNAUTHENTICATED');
  }
  return profilUser(user);
}
