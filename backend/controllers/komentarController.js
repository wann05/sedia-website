import * as komentarService from '../services/komentarService.js';
import { namaRoomKomentar } from '../socket/komentarSocket.js';

export async function daftarKomentarMateri(req, res, next) {
  try {
    const data = await komentarService.getKomentarDariMateri(
      req.user,
      req.params.idMateri,
      req.query.id_mahasiswa,
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function kirimKomentarMateri(req, res, next) {
  try {
    const idMahasiswa = req.query.id_mahasiswa ?? req.body?.id_mahasiswa;
    const data = await komentarService.kirimKomentarDariMateri(
      req.user,
      req.params.idMateri,
      idMahasiswa,
      req.body,
    );
    const io = req.app.get('io');
    if (io && data) {
      io.to(namaRoomKomentar(data.id_materi, data.id_mahasiswa)).emit('komentar:pesan', data);
    }
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}
