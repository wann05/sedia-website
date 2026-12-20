import db from '../config/db.js';
import * as materiModel from '../models/materiModel.js';
import AppError from '../utils/AppError.js';
import { idPositif, teksOpsional, teksWajib } from '../utils/validasi.js';
import { parseTanggalWajib, pastikanDeadlineTidakLampau, samaMenit } from '../utils/waktu.js';
import { hapusDaftarBerkas, metadataBerkasMulter } from './berkasService.js';
import { pastikanKelasMilikDosen } from './kelasService.js';

function parseTipeOpsional(tipe) {
  if (tipe === undefined || tipe === null || String(tipe).trim() === '') return null;
  const nilai = String(tipe).trim().toLowerCase();
  if (nilai !== 'materi' && nilai !== 'tugas') {
    throw new AppError('Tipe materi tidak valid', 400, 'VALIDATION_ERROR');
  }
  return nilai;
}

function parseBobotNilai(nilai) {
  if (nilai === undefined || nilai === null || String(nilai).trim() === '') {
    return null;
  }
  const angka = Number(nilai);
  if (!Number.isInteger(angka) || angka < 0 || angka > 100) {
    throw new AppError('Bobot nilai harus berupa bilangan bulat antara 0 sampai 100', 400, 'VALIDATION_ERROR');
  }
  return angka;
}

function parseDaftarIdHapus(raw) {
  if (raw === undefined || raw === null || String(raw).trim() === '') return [];
  let daftar = raw;
  if (typeof raw === 'string') {
    try {
      daftar = JSON.parse(raw);
    } catch {
      daftar = [raw];
    }
  }
  if (!Array.isArray(daftar)) {
    daftar = [daftar];
  }
  const hasil = new Set();
  for (const item of daftar) {
    if (String(item ?? '').trim() === '') continue;
    hasil.add(idPositif(item, 'ID lampiran'));
  }
  return [...hasil];
}

function validasiDataMateri(tipe, body = {}) {
  const judul = teksWajib(body.judul, 'Judul', 150);
  const deskripsi = teksOpsional(body.deskripsi, 'Deskripsi', 10000);

  if (tipe === 'materi') {
    const adaDeadline = body.deadline !== undefined && body.deadline !== null && String(body.deadline).trim() !== '' && String(body.deadline) !== 'null';
    const adaBobot = body.bobot_nilai !== undefined && body.bobot_nilai !== null && String(body.bobot_nilai).trim() !== '' && String(body.bobot_nilai) !== 'null';
    if (adaDeadline || adaBobot) {
      throw new AppError('Materi tidak boleh memiliki deadline atau bobot nilai', 400, 'VALIDATION_ERROR');
    }
    return { judul, deskripsi, deadline: null, bobot_nilai: null };
  }

  const deadline = parseTanggalWajib(body.deadline, 'Deadline');
  const bobot_nilai = parseBobotNilai(body.bobot_nilai);
  return { judul, deskripsi, deadline, bobot_nilai };
}

export async function getMateriKelas(idDosen, idKelas, tipeQuery) {
  const kelas = await pastikanKelasMilikDosen(idKelas, idDosen);
  const tipe = parseTipeOpsional(tipeQuery);
  return materiModel.daftarMateriKelas(kelas.id_kelas, tipe);
}

export async function getDetailMateriDosen(idDosen, idMateri) {
  const materiId = idPositif(idMateri, 'ID materi');
  const materi = await materiModel.cariMateriMilikDosen(materiId, idDosen);
  if (!materi) {
    throw new AppError('Materi tidak ditemukan', 404, 'NOT_FOUND');
  }
  const lampiran = await materiModel.daftarLampiranMateri(materi.id_materi);
  return { ...materi, lampiran };
}

export async function buatMateri(idDosen, idKelas, body, files = []) {
  const kelas = await pastikanKelasMilikDosen(idKelas, idDosen);
  const tipe = parseTipeOpsional(body?.tipe);
  if (!tipe) {
    throw new AppError('Tipe harus materi atau tugas', 400, 'VALIDATION_ERROR');
  }

  const data = validasiDataMateri(tipe, body);
  if (tipe === 'tugas') {
    const [[waktuRow]] = await db.query('SELECT NOW() AS sekarang');
    pastikanDeadlineTidakLampau(data.deadline, waktuRow.sekarang);
  }
  const berkasBaru = files.map(metadataBerkasMulter);

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const idMateriBaru = await materiModel.tambahMateri(conn, {
      id_kelas: kelas.id_kelas,
      tipe,
      ...data,
    });
    await materiModel.tambahLampiranMateri(conn, idMateriBaru, berkasBaru);
    await conn.commit();
    return getDetailMateriDosen(idDosen, idMateriBaru);
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }
}

export async function ubahMateri(idDosen, idMateri, body, files = []) {
  const materiId = idPositif(idMateri, 'ID materi');
  const existing = await materiModel.cariMateriMilikDosen(materiId, idDosen);
  if (!existing) {
    throw new AppError('Materi tidak ditemukan', 404, 'NOT_FOUND');
  }

  const tipeBody = parseTipeOpsional(body?.tipe);
  if (tipeBody && tipeBody !== existing.tipe) {
    throw new AppError('Tipe materi tidak dapat diubah', 400, 'VALIDATION_ERROR');
  }

  const data = validasiDataMateri(existing.tipe, body);
  if (existing.tipe === 'tugas') {
    const [[waktuRow]] = await db.query('SELECT NOW() AS sekarang');
    pastikanDeadlineTidakLampau(data.deadline, waktuRow.sekarang, existing.deadline);
    if (samaMenit(data.deadline, existing.deadline)) {
      // Pertahankan nilai deadline asli beserta detiknya jika tidak diubah pengguna.
      data.deadline = existing.deadline;
    }
  }
  const hapusIds = parseDaftarIdHapus(body?.hapus_lampiran);
  const berkasBaru = files.map(metadataBerkasMulter);

  let urlDihapus = [];
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    if (hapusIds.length > 0) {
      const targetRows = await materiModel.cariUrlLampiranMateriByIds(conn, existing.id_materi, hapusIds);
      urlDihapus = targetRows.map((r) => r.url);
      await materiModel.hapusLampiranMateriByIds(conn, existing.id_materi, hapusIds);
    }

    await materiModel.ubahMateri(conn, existing.id_materi, data);
    await materiModel.tambahLampiranMateri(conn, existing.id_materi, berkasBaru);
    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  await hapusDaftarBerkas(urlDihapus);
  return getDetailMateriDosen(idDosen, existing.id_materi);
}

export async function hapusMateri(idDosen, idMateri) {
  const materiId = idPositif(idMateri, 'ID materi');
  const existing = await materiModel.cariMateriMilikDosen(materiId, idDosen);
  if (!existing) {
    throw new AppError('Materi tidak ditemukan', 404, 'NOT_FOUND');
  }

  const daftarUrl = await materiModel.daftarSemuaUrlMateri(existing.id_materi);
  const terhapus = await materiModel.hapusMateri(existing.id_materi);
  if (!terhapus) {
    throw new AppError('Materi tidak ditemukan', 404, 'NOT_FOUND');
  }

  await hapusDaftarBerkas(daftarUrl);
  return { ok: true };
}

export async function ambilLampiranMateriUntukUnduh(user, idLampiran) {
  const lampiranId = idPositif(idLampiran, 'ID lampiran');
  const lampiran = await materiModel.cariLampiranMateriUntukUnduh(lampiranId);
  if (!lampiran) {
    throw new AppError('Lampiran tidak ditemukan', 404, 'NOT_FOUND');
  }

  if (user.role === 'dosen') {
    if (lampiran.id_dosen !== user.id_dosen) {
      throw new AppError('Lampiran tidak ditemukan', 404, 'NOT_FOUND');
    }
    return lampiran;
  }

  const peserta = await materiModel.cekPesertaKelas(lampiran.id_kelas, user.id_mahasiswa);
  if (!peserta) {
    throw new AppError('Lampiran tidak ditemukan', 404, 'NOT_FOUND');
  }
  return lampiran;
}
