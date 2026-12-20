import { hapusBerkasReq } from '../services/berkasService.js';
import * as materiService from '../services/materiService.js';

export async function daftarMateriKelas(req, res, next) {
  try {
    const data = await materiService.getMateriKelas(
      req.user.id_dosen,
      req.params.idKelas,
      req.query.tipe,
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function detailMateri(req, res, next) {
  try {
    const data = await materiService.getDetailMateriDosen(req.user.id_dosen, req.params.idMateri);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function buatMateri(req, res, next) {
  try {
    const data = await materiService.buatMateri(
      req.user.id_dosen,
      req.params.idKelas,
      req.body,
      req.files,
    );
    res.status(201).json(data);
  } catch (err) {
    await hapusBerkasReq(req.files);
    next(err);
  }
}

export async function ubahMateri(req, res, next) {
  try {
    const data = await materiService.ubahMateri(
      req.user.id_dosen,
      req.params.idMateri,
      req.body,
      req.files,
    );
    res.json(data);
  } catch (err) {
    await hapusBerkasReq(req.files);
    next(err);
  }
}

export async function hapusMateri(req, res, next) {
  try {
    const hasil = await materiService.hapusMateri(req.user.id_dosen, req.params.idMateri);
    res.json(hasil);
  } catch (err) {
    next(err);
  }
}
