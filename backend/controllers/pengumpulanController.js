import { hapusBerkasReq } from '../services/berkasService.js';
import * as pengumpulanService from '../services/pengumpulanService.js';

// === Handler sisi dosen ===

export async function daftarTugasKelas(req, res, next) {
  try {
    const data = await pengumpulanService.getTugasKelasDosen(req.user.id_dosen, req.params.idKelas);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function daftarPengumpulanTugas(req, res, next) {
  try {
    const data = await pengumpulanService.getPengumpulanTugasDosen(req.user.id_dosen, req.params.idMateri);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function detailPengumpulanDosen(req, res, next) {
  try {
    const data = await pengumpulanService.getDetailPengumpulanDosen(
      req.user.id_dosen,
      req.params.idMateri,
      req.params.idMahasiswa,
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function simpanPenilaian(req, res, next) {
  try {
    const data = await pengumpulanService.simpanPenilaianDosen(
      req.user.id_dosen,
      req.params.idPengumpulan,
      req.body,
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
}

// === Handler sisi mahasiswa ===

export async function daftarKelasMahasiswa(req, res, next) {
  try {
    const data = await pengumpulanService.getKelasMahasiswa(req.user.id_mahasiswa);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function gabungKelas(req, res, next) {
  try {
    const data = await pengumpulanService.gabungKelasMahasiswa(req.user.id_mahasiswa, req.body);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

export async function detailKelasMahasiswa(req, res, next) {
  try {
    const data = await pengumpulanService.getDetailKelasMahasiswa(req.user.id_mahasiswa, req.params.idKelas);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function anggotaKelasMahasiswa(req, res, next) {
  try {
    const data = await pengumpulanService.getAnggotaKelasMahasiswa(req.user.id_mahasiswa, req.params.idKelas);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function daftarMateriMahasiswa(req, res, next) {
  try {
    const data = await pengumpulanService.getDaftarMateriMahasiswa(req.user.id_mahasiswa, req.params.idKelas);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function detailMateriMahasiswa(req, res, next) {
  try {
    const data = await pengumpulanService.getDetailMateriMahasiswa(req.user.id_mahasiswa, req.params.idMateri);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function pengumpulanSaya(req, res, next) {
  try {
    const data = await pengumpulanService.getPengumpulanSayaMahasiswa(req.user.id_mahasiswa, req.params.idMateri);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function kumpulkanTugas(req, res, next) {
  try {
    const data = await pengumpulanService.kumpulkanTugasMahasiswa(
      req.user.id_mahasiswa,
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

export async function batalkanPengumpulan(req, res, next) {
  try {
    const data = await pengumpulanService.batalkanPengumpulanMahasiswa(
      req.user.id_mahasiswa,
      req.params.idMateri,
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
}
