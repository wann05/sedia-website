import * as komentarModel from '../models/komentarModel.js';
import * as materiModel from '../models/materiModel.js';
import AppError from '../utils/AppError.js';
import { idPositif, teksWajib } from '../utils/validasi.js';

export async function pastikanAksesKomentar(user, idMateri, idMahasiswaParam, { untukKirim = false } = {}) {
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
  const masihAnggota = await materiModel.cekPesertaKelas(materi.id_kelas, mahasiswaId);

  if (untukKirim) {
    if (!masihAnggota) {
      throw new AppError('Mahasiswa sudah bukan anggota kelas, tidak dapat mengirim komentar', 400, 'VALIDATION_ERROR');
    }
  } else {
    const adaRiwayat = masihAnggota || await komentarModel.adaRiwayatMahasiswaDiTugas(materi.id_materi, mahasiswaId);
    if (!adaRiwayat) {
      throw new AppError('Mahasiswa tidak ditemukan di kelas ini', 404, 'NOT_FOUND');
    }
  }

  return { idMateri: materi.id_materi, idKelas: materi.id_kelas, idMahasiswa: mahasiswaId };
}

export async function getKomentarDariMateri(user, idMateri, idMahasiswaQuery) {
  const { idMateri: materiId, idMahasiswa } = await pastikanAksesKomentar(
    user,
    idMateri,
    idMahasiswaQuery,
  );
  return komentarModel.daftarKomentarPribadi(materiId, idMahasiswa);
}

export async function kirimKomentarDariMateri(user, idMateri, idMahasiswaParam, body = {}) {
  const { idMateri: materiId, idMahasiswa } = await pastikanAksesKomentar(
    user,
    idMateri,
    idMahasiswaParam,
    { untukKirim: true },
  );

  const isi_komentar = teksWajib(body.isi_komentar, 'Komentar', 2000);
  const idBaru = await komentarModel.tambahKomentarPribadi({
    id_materi: materiId,
    id_mahasiswa: idMahasiswa,
    id_pengirim: user.id_user,
    isi_komentar,
  });

  return komentarModel.cariKomentarById(idBaru);
}
