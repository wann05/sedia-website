import * as komentarModel from '../models/komentarModel.js';
import * as materiModel from '../models/materiModel.js';
import AppError from '../utils/AppError.js';
import { idPositif, teksWajib } from '../utils/validasi.js';

async function resolveKonteksDariMateri(user, idMateri, idMahasiswaParam) {
  const materiId = idPositif(idMateri, 'ID materi');
  const materi = await komentarModel.cariInfoMateri(materiId);
  if (!materi) {
    throw new AppError('Tugas tidak ditemukan', 404, 'NOT_FOUND');
  }

  if (user.role === 'mahasiswa') {
    const peserta = await materiModel.cekPesertaKelas(materi.id_kelas, user.id_mahasiswa);
    if (!peserta) {
      throw new AppError('Tugas tidak ditemukan', 404, 'NOT_FOUND');
    }
    if (materi.tipe !== 'tugas') {
      throw new AppError('Komentar hanya tersedia pada tugas', 400, 'VALIDATION_ERROR');
    }
    return { idMateri: materi.id_materi, idKelas: materi.id_kelas, idMahasiswa: user.id_mahasiswa };
  }

  if (materi.id_dosen !== user.id_dosen) {
    throw new AppError('Tugas tidak ditemukan', 404, 'NOT_FOUND');
  }
  if (materi.tipe !== 'tugas') {
    throw new AppError('Komentar hanya tersedia pada tugas', 400, 'VALIDATION_ERROR');
  }
  if (idMahasiswaParam === undefined || idMahasiswaParam === null || String(idMahasiswaParam).trim() === '') {
    throw new AppError('Parameter id_mahasiswa wajib diisi', 400, 'VALIDATION_ERROR');
  }

  const mahasiswaId = idPositif(idMahasiswaParam, 'ID mahasiswa');
  return { idMateri: materi.id_materi, idKelas: materi.id_kelas, idMahasiswa: mahasiswaId };
}

export async function getKomentarDariMateri(user, idMateri, idMahasiswaQuery) {
  const { idMateri: materiId, idKelas, idMahasiswa } = await resolveKonteksDariMateri(
    user,
    idMateri,
    idMahasiswaQuery,
  );

  if (user.role === 'dosen') {
    const masihAnggota = await materiModel.cekPesertaKelas(idKelas, idMahasiswa);
    const adaRiwayat = masihAnggota || await komentarModel.adaRiwayatMahasiswaDiTugas(materiId, idMahasiswa);
    if (!adaRiwayat) {
      throw new AppError('Mahasiswa tidak ditemukan di kelas ini', 404, 'NOT_FOUND');
    }
  }

  return komentarModel.daftarKomentarPribadi(materiId, idMahasiswa);
}

export async function kirimKomentarDariMateri(user, idMateri, idMahasiswaParam, body = {}) {
  const { idMateri: materiId, idKelas, idMahasiswa } = await resolveKonteksDariMateri(
    user,
    idMateri,
    idMahasiswaParam,
  );

  if (user.role === 'dosen') {
    const masihAnggota = await materiModel.cekPesertaKelas(idKelas, idMahasiswa);
    if (!masihAnggota) {
      throw new AppError('Mahasiswa sudah bukan anggota kelas, tidak dapat mengirim komentar', 400, 'VALIDATION_ERROR');
    }
  }

  const isi_komentar = teksWajib(body.isi_komentar, 'Komentar', 2000);
  const idBaru = await komentarModel.tambahKomentarPribadi({
    id_materi: materiId,
    id_mahasiswa: idMahasiswa,
    id_pengirim: user.id_user,
    isi_komentar,
  });

  return komentarModel.cariKomentarById(idBaru);
}

export async function getKomentarDariPengumpulanDosen(user, idPengumpulan) {
  const pengumpulanId = idPositif(idPengumpulan, 'ID pengumpulan');
  const data = await komentarModel.cariPengumpulanUntukKomentarDosen(pengumpulanId, user.id_dosen);
  if (!data) {
    throw new AppError('Pengumpulan tidak ditemukan', 404, 'NOT_FOUND');
  }
  if (data.tipe !== 'tugas') {
    throw new AppError('Komentar hanya tersedia pada tugas', 400, 'VALIDATION_ERROR');
  }

  return komentarModel.daftarKomentarPribadi(data.id_materi, data.id_mahasiswa);
}

export async function kirimKomentarDariPengumpulanDosen(user, idPengumpulan, body = {}) {
  const pengumpulanId = idPositif(idPengumpulan, 'ID pengumpulan');
  const data = await komentarModel.cariPengumpulanUntukKomentarDosen(pengumpulanId, user.id_dosen);
  if (!data) {
    throw new AppError('Pengumpulan tidak ditemukan', 404, 'NOT_FOUND');
  }
  if (data.tipe !== 'tugas') {
    throw new AppError('Komentar hanya tersedia pada tugas', 400, 'VALIDATION_ERROR');
  }

  const masihAnggota = await materiModel.cekPesertaKelas(data.id_kelas, data.id_mahasiswa);
  if (!masihAnggota) {
    throw new AppError('Mahasiswa sudah bukan anggota kelas, tidak dapat mengirim komentar', 400, 'VALIDATION_ERROR');
  }

  const isi_komentar = teksWajib(body.isi_komentar, 'Komentar', 2000);
  const idBaru = await komentarModel.tambahKomentarPribadi({
    id_materi: data.id_materi,
    id_mahasiswa: data.id_mahasiswa,
    id_pengirim: user.id_user,
    isi_komentar,
  });

  return komentarModel.cariKomentarById(idBaru);
}
