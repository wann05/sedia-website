import * as komentarService from '../services/komentarService.js';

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
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

export async function daftarKomentarPengumpulanDosen(req, res, next) {
  try {
    const data = await komentarService.getKomentarDariPengumpulanDosen(
      req.user,
      req.params.idPengumpulan,
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function kirimKomentarPengumpulanDosen(req, res, next) {
  try {
    const data = await komentarService.kirimKomentarDariPengumpulanDosen(
      req.user,
      req.params.idPengumpulan,
      req.body,
    );
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}
