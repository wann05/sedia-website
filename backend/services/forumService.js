import * as forumModel from '../models/forumModel.js';
import * as materiModel from '../models/materiModel.js';
import AppError from '../utils/AppError.js';
import { idPositif, teksWajib } from '../utils/validasi.js';

export async function pastikanAksesForumKelas(user, idKelas) {
  const kelasId = idPositif(idKelas, 'ID kelas');

  if (user.role === 'dosen') {
    const pemilik = await forumModel.cekAksesDosenKelas(kelasId, user.id_dosen);
    if (!pemilik) {
      throw new AppError('Kelas tidak ditemukan', 404, 'NOT_FOUND');
    }
    return kelasId;
  }

  const peserta = await materiModel.cekPesertaKelas(kelasId, user.id_mahasiswa);
  if (!peserta) {
    throw new AppError('Kelas tidak ditemukan', 404, 'NOT_FOUND');
  }
  return kelasId;
}

export async function getPesanForum(user, idKelas) {
  const kelasId = await pastikanAksesForumKelas(user, idKelas);
  return forumModel.daftarPesanForum(kelasId);
}

export async function kirimPesanForum(user, idKelas, body = {}) {
  const kelasId = await pastikanAksesForumKelas(user, idKelas);
  const isi_pesan = teksWajib(body.isi_pesan, 'Pesan', 2000);

  const idBaru = await forumModel.tambahPesanForum({
    id_kelas: kelasId,
    id_pengirim: user.id_user,
    isi_pesan,
  });

  return forumModel.cariPesanForumById(idBaru);
}
