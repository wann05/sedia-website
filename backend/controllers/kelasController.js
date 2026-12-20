import * as kelasService from '../services/kelasService.js';
import { hapusRoomForumKelas, keluarkanUserDariRoomKelas } from '../socket/forumSocket.js';
import { hapusRoomKomentarKelas, keluarkanUserDariRoomKomentar } from '../socket/komentarSocket.js';

export async function daftarKelas(req, res, next) {
  try {
    const data = await kelasService.getKelasDosen(req.user.id_dosen);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function buatKelas(req, res, next) {
  try {
    const kelas = await kelasService.buatKelas(req.user.id_dosen, req.body);
    res.status(201).json(kelas);
  } catch (err) {
    next(err);
  }
}

export async function detailKelas(req, res, next) {
  try {
    const kelas = await kelasService.getDetailKelas(req.user.id_dosen, req.params.idKelas);
    res.json(kelas);
  } catch (err) {
    next(err);
  }
}

export async function hapusKelas(req, res, next) {
  try {
    const hasil = await kelasService.hapusKelas(req.user.id_dosen, req.params.idKelas);
    const io = req.app.get('io');
    hapusRoomForumKelas(io, hasil.id_kelas);
    hapusRoomKomentarKelas(io, hasil.daftarIdMateri);
    res.json({ ok: hasil.ok });
  } catch (err) {
    next(err);
  }
}

export async function anggotaKelas(req, res, next) {
  try {
    const anggota = await kelasService.getAnggotaKelas(req.user.id_dosen, req.params.idKelas);
    res.json(anggota);
  } catch (err) {
    next(err);
  }
}

export async function keluarkanMahasiswa(req, res, next) {
  try {
    const hasil = await kelasService.keluarkanMahasiswa(
      req.user.id_dosen,
      req.params.idKelas,
      req.params.idMahasiswa,
    );
    const io = req.app.get('io');
    // Hentikan penerimaan pesan forum dan komentar real-time bagi mahasiswa yang baru dikeluarkan.
    keluarkanUserDariRoomKelas(io, req.params.idKelas, hasil.id_user);
    keluarkanUserDariRoomKomentar(io, hasil.daftarIdMateri, hasil.id_mahasiswa, hasil.id_user);
    res.json({ ok: hasil.ok });
  } catch (err) {
    next(err);
  }
}
