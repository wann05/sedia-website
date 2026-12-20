import * as kelasModel from '../models/kelasModel.js';
import AppError from '../utils/AppError.js';
import { idPositif, teksWajib } from '../utils/validasi.js';
import { hapusDaftarBerkas } from './berkasService.js';

function normalisasiKelas(row) {
  return {
    ...row,
    jumlah_anggota: Number(row.jumlah_anggota ?? 0),
  };
}

function validasiBuatKelas(body = {}) {
  const nama_kelas = teksWajib(body.nama_kelas, 'Nama kelas', 100);

  const kode_kelas = String(body.kode_kelas ?? '').trim().toUpperCase();
  if (!kode_kelas) {
    throw new AppError('Kode kelas wajib diisi', 400, 'VALIDATION_ERROR');
  }
  if (!/^[A-Z0-9]{1,10}$/.test(kode_kelas)) {
    throw new AppError('Kode kelas hanya boleh huruf besar dan angka, maksimal 10 karakter', 400, 'VALIDATION_ERROR');
  }

  const semester = String(body.semester ?? '').trim().toLowerCase();
  if (semester !== 'ganjil' && semester !== 'genap') {
    throw new AppError('Semester harus ganjil atau genap', 400, 'VALIDATION_ERROR');
  }

  const tahun_ajaran = String(body.tahun_ajaran ?? '').trim();
  if (!/^\d{4}\/\d{4}$/.test(tahun_ajaran)) {
    throw new AppError('Tahun ajaran harus berformat seperti 2026/2027', 400, 'VALIDATION_ERROR');
  }

  return { nama_kelas, kode_kelas, semester, tahun_ajaran };
}

export async function pastikanKelasMilikDosen(idKelas, idDosen) {
  const kelasId = idPositif(idKelas, 'ID kelas');
  const kelas = await kelasModel.cariKelasMilikDosen(kelasId, idDosen);
  if (!kelas) {
    throw new AppError('Kelas tidak ditemukan', 404, 'NOT_FOUND');
  }
  return normalisasiKelas(kelas);
}

export async function getKelasDosen(idDosen) {
  const rows = await kelasModel.daftarKelasDosen(idDosen);
  return rows.map(normalisasiKelas);
}

export async function buatKelas(idDosen, body) {
  const data = validasiBuatKelas(body);
  const sudahAda = await kelasModel.cariKelasByKode(data.kode_kelas);
  if (sudahAda) {
    throw new AppError('Kode kelas sudah digunakan', 409, 'DUPLICATE_ENTRY');
  }

  const idBaru = await kelasModel.buatKelas({ id_dosen: idDosen, ...data });
  const kelas = await kelasModel.cariKelasMilikDosen(idBaru, idDosen);
  return normalisasiKelas(kelas);
}

export async function getDetailKelas(idDosen, idKelas) {
  return pastikanKelasMilikDosen(idKelas, idDosen);
}

export async function hapusKelas(idDosen, idKelas) {
  const kelas = await pastikanKelasMilikDosen(idKelas, idDosen);
  const [daftarUrl, daftarIdMateri] = await Promise.all([
    kelasModel.daftarUrlLampiranKelas(kelas.id_kelas),
    kelasModel.daftarIdMateriKelas(kelas.id_kelas),
  ]);

  const terhapus = await kelasModel.hapusKelas(kelas.id_kelas, idDosen);
  if (!terhapus) {
    throw new AppError('Kelas tidak ditemukan', 404, 'NOT_FOUND');
  }

  await hapusDaftarBerkas(daftarUrl);
  return { ok: true, id_kelas: kelas.id_kelas, daftarIdMateri };
}

export async function getAnggotaKelas(idDosen, idKelas) {
  const kelas = await pastikanKelasMilikDosen(idKelas, idDosen);
  return kelasModel.daftarAnggotaKelas(kelas.id_kelas);
}

export async function keluarkanMahasiswa(idDosen, idKelas, idMahasiswa) {
  const kelas = await pastikanKelasMilikDosen(idKelas, idDosen);
  const mahasiswaId = idPositif(idMahasiswa, 'ID mahasiswa');

  const anggota = await kelasModel.cariMahasiswaDiKelas(kelas.id_kelas, mahasiswaId);
  if (!anggota) {
    throw new AppError('Mahasiswa tidak terdaftar di kelas ini', 404, 'NOT_FOUND');
  }

  const daftarIdMateri = await kelasModel.daftarIdMateriKelas(kelas.id_kelas);
  await kelasModel.keluarkanMahasiswa(kelas.id_kelas, mahasiswaId);
  return { ok: true, id_user: anggota.id_user, id_mahasiswa: mahasiswaId, daftarIdMateri };
}
