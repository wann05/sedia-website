import db from '../config/db.js';
import * as kelasModel from '../models/kelasModel.js';
import * as materiModel from '../models/materiModel.js';
import * as pengumpulanModel from '../models/pengumpulanModel.js';
import AppError from '../utils/AppError.js';
import { idPositif, teksOpsional } from '../utils/validasi.js';
import { hapusDaftarBerkas, metadataBerkasMulter } from './berkasService.js';
import { pastikanKelasMilikDosen } from './kelasService.js';

function formatKelasMahasiswa(row) {
  return {
    id_kelas: row.id_kelas,
    id_dosen: row.id_dosen,
    nama_kelas: row.nama_kelas,
    kode_kelas: row.kode_kelas,
    semester: row.semester,
    tahun_ajaran: row.tahun_ajaran,
    created_at: row.created_at,
    jumlah_anggota: Number(row.jumlah_anggota ?? 0),
    jumlah_tugas_belum_dikumpulkan: Number(row.jumlah_tugas_belum_dikumpulkan ?? 0),
    dosen: {
      id_dosen: row.id_dosen,
      id_user: row.dosen_id_user,
      nip: row.dosen_nip,
      nama: row.dosen_nama,
      email: row.dosen_email,
    },
  };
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

function validasiPenilaian(body = {}) {
  const nilaiRaw = String(body.nilai ?? '').trim();
  if (!nilaiRaw || !/^\d{1,3}(\.\d{1,2})?$/.test(nilaiRaw)) {
    throw new AppError('Nilai wajib diisi antara 0 sampai 100 (maksimal 2 angka desimal)', 400, 'VALIDATION_ERROR');
  }
  const nilai = Number(nilaiRaw);
  if (!Number.isFinite(nilai) || nilai < 0 || nilai > 100) {
    throw new AppError('Nilai wajib diisi antara 0 sampai 100 (maksimal 2 angka desimal)', 400, 'VALIDATION_ERROR');
  }
  const catatan_dosen = teksOpsional(body.catatan_dosen, 'Catatan dosen', 10000);
  return { nilai, catatan_dosen };
}

// === Sisi dosen ===

export async function getTugasKelasDosen(idDosen, idKelas) {
  const kelas = await pastikanKelasMilikDosen(idKelas, idDosen);
  return pengumpulanModel.daftarTugasKelasDosen(kelas.id_kelas);
}

export async function getPengumpulanTugasDosen(idDosen, idMateri) {
  const materiId = idPositif(idMateri, 'ID materi');
  const materi = await pengumpulanModel.cariTugasMilikDosen(materiId, idDosen);
  if (!materi) {
    throw new AppError('Tugas tidak ditemukan', 404, 'NOT_FOUND');
  }

  const hasil = await pengumpulanModel.daftarPengumpulanTugas(materi.id_kelas, materi.id_materi);
  return { materi, ...hasil };
}

export async function getDetailPengumpulanDosen(idDosen, idMateri, idMahasiswa) {
  const materiId = idPositif(idMateri, 'ID materi');
  const mahasiswaId = idPositif(idMahasiswa, 'ID mahasiswa');

  const materi = await pengumpulanModel.cariTugasMilikDosen(materiId, idDosen);
  if (!materi) {
    throw new AppError('Tugas tidak ditemukan', 404, 'NOT_FOUND');
  }

  const mahasiswa = await pengumpulanModel.cariProfilMahasiswaDiTugas(
    materi.id_kelas,
    materi.id_materi,
    mahasiswaId,
  );
  if (!mahasiswa) {
    throw new AppError('Mahasiswa tidak ditemukan di kelas ini', 404, 'NOT_FOUND');
  }

  const pengumpulan = await pengumpulanModel.cariPengumpulanMahasiswa(materi.id_materi, mahasiswaId);
  const lampiran = pengumpulan
    ? await pengumpulanModel.daftarLampiranPengumpulan(pengumpulan.id_pengumpulan)
    : [];

  return {
    id_pengumpulan: pengumpulan?.id_pengumpulan ?? null,
    id_materi: materi.id_materi,
    id_mahasiswa: mahasiswa.id_mahasiswa,
    id_user: mahasiswa.id_user,
    nama: mahasiswa.nama,
    nim: mahasiswa.nim,
    angkatan: mahasiswa.angkatan,
    email: mahasiswa.email,
    masih_anggota: mahasiswa.masih_anggota,
    status: pengumpulan?.status ?? null,
    waktu_pengumpulan: pengumpulan?.waktu_pengumpulan ?? null,
    catatan_mahasiswa: pengumpulan?.catatan_mahasiswa ?? null,
    nilai: pengumpulan?.nilai ?? null,
    catatan_dosen: pengumpulan?.catatan_dosen ?? null,
    dinilai_pada: pengumpulan?.dinilai_pada ?? null,
    pengumpulan: pengumpulan ? { ...pengumpulan, lampiran } : null,
    materi,
    lampiran,
  };
}

export async function simpanPenilaianDosen(idDosen, idPengumpulan, body) {
  const pengumpulanId = idPositif(idPengumpulan, 'ID pengumpulan');
  const existing = await pengumpulanModel.cariPengumpulanMilikDosenById(pengumpulanId, idDosen);
  if (!existing) {
    throw new AppError('Pengumpulan tidak ditemukan', 404, 'NOT_FOUND');
  }
  if (existing.status !== 'dikumpulkan') {
    throw new AppError('Penilaian hanya dapat diberikan pada pengumpulan yang sudah dikirim', 400, 'VALIDATION_ERROR');
  }

  const data = validasiPenilaian(body);
  await pengumpulanModel.simpanPenilaian(existing.id_pengumpulan, data);
  return pengumpulanModel.cariPengumpulanMilikDosenById(existing.id_pengumpulan, idDosen);
}

// === Sisi mahasiswa ===

export async function getKelasMahasiswa(idMahasiswa) {
  const rows = await pengumpulanModel.daftarKelasMahasiswa(idMahasiswa);
  return rows.map(formatKelasMahasiswa);
}

export async function gabungKelasMahasiswa(idMahasiswa, body = {}) {
  const kode = String(body.kode_kelas ?? '').trim().toUpperCase();
  if (!kode) {
    throw new AppError('Kode kelas wajib diisi', 400, 'VALIDATION_ERROR');
  }
  if (kode.length > 10) {
    throw new AppError('Kode kelas tidak ditemukan', 404, 'NOT_FOUND');
  }

  const kelas = await kelasModel.cariKelasByKode(kode);
  if (!kelas) {
    throw new AppError('Kode kelas tidak ditemukan', 404, 'NOT_FOUND');
  }

  const sudahAnggota = await materiModel.cekPesertaKelas(kelas.id_kelas, idMahasiswa);
  if (sudahAnggota) {
    throw new AppError('Anda sudah bergabung di kelas ini', 409, 'DUPLICATE_ENTRY');
  }

  await pengumpulanModel.gabungKelas(kelas.id_kelas, idMahasiswa);
  const detail = await pengumpulanModel.cariDetailKelasMahasiswa(kelas.id_kelas, idMahasiswa);
  return formatKelasMahasiswa(detail);
}

export async function getDetailKelasMahasiswa(idMahasiswa, idKelas) {
  const kelasId = idPositif(idKelas, 'ID kelas');
  const detail = await pengumpulanModel.cariDetailKelasMahasiswa(kelasId, idMahasiswa);
  if (!detail) {
    throw new AppError('Kelas tidak ditemukan atau Anda tidak terdaftar', 404, 'NOT_FOUND');
  }
  return formatKelasMahasiswa(detail);
}

export async function getAnggotaKelasMahasiswa(idMahasiswa, idKelas) {
  const kelasId = idPositif(idKelas, 'ID kelas');
  const terdaftar = await materiModel.cekPesertaKelas(kelasId, idMahasiswa);
  if (!terdaftar) {
    throw new AppError('Kelas tidak ditemukan atau Anda tidak terdaftar', 404, 'NOT_FOUND');
  }

  const [dosen, mahasiswa] = await Promise.all([
    pengumpulanModel.cariDosenKelas(kelasId),
    kelasModel.daftarAnggotaKelas(kelasId),
  ]);
  return {
    dosen,
    mahasiswa,
    jumlah_anggota: dosen.length + mahasiswa.length,
  };
}

export async function getDaftarMateriMahasiswa(idMahasiswa, idKelas) {
  const kelasId = idPositif(idKelas, 'ID kelas');
  const terdaftar = await materiModel.cekPesertaKelas(kelasId, idMahasiswa);
  if (!terdaftar) {
    throw new AppError('Kelas tidak ditemukan atau Anda tidak terdaftar', 404, 'NOT_FOUND');
  }
  return pengumpulanModel.daftarMateriMahasiswa(kelasId, idMahasiswa);
}

export async function getDetailMateriMahasiswa(idMahasiswa, idMateri) {
  const materiId = idPositif(idMateri, 'ID materi');
  const row = await pengumpulanModel.cariMateriUntukMahasiswa(materiId, idMahasiswa);
  if (!row) {
    throw new AppError('Materi tidak ditemukan', 404, 'NOT_FOUND');
  }

  const lampiran = await materiModel.daftarLampiranMateri(row.id_materi);
  return {
    id_materi: row.id_materi,
    id_kelas: row.id_kelas,
    tipe: row.tipe,
    judul: row.judul,
    deskripsi: row.deskripsi,
    deadline: row.deadline,
    bobot_nilai: row.bobot_nilai,
    created_at: row.created_at,
    updated_at: row.updated_at,
    lampiran,
    dosen: {
      id_dosen: row.id_dosen,
      id_user: row.dosen_id_user,
      nip: row.dosen_nip,
      nama: row.dosen_nama,
      email: row.dosen_email,
    },
  };
}

export async function getPengumpulanSayaMahasiswa(idMahasiswa, idMateri) {
  const materiId = idPositif(idMateri, 'ID materi');
  const materi = await pengumpulanModel.cariMateriUntukMahasiswa(materiId, idMahasiswa);
  if (!materi) {
    throw new AppError('Materi tidak ditemukan', 404, 'NOT_FOUND');
  }
  if (materi.tipe !== 'tugas') {
    throw new AppError('Materi bukan tugas', 400, 'VALIDATION_ERROR');
  }

  const pengumpulan = await pengumpulanModel.cariPengumpulanMahasiswa(materi.id_materi, idMahasiswa);
  if (!pengumpulan) return null;

  const lampiran = await pengumpulanModel.daftarLampiranPengumpulan(pengumpulan.id_pengumpulan);
  return { ...pengumpulan, lampiran };
}

export async function kumpulkanTugasMahasiswa(idMahasiswa, idMateri, body = {}, files = []) {
  const materiId = idPositif(idMateri, 'ID materi');
  const materi = await pengumpulanModel.cariMateriUntukMahasiswa(materiId, idMahasiswa);
  if (!materi) {
    throw new AppError('Tugas tidak ditemukan', 404, 'NOT_FOUND');
  }
  if (materi.tipe !== 'tugas') {
    throw new AppError('Materi bukan tugas', 400, 'VALIDATION_ERROR');
  }

  const catatan_mahasiswa = teksOpsional(body.catatan_mahasiswa, 'Catatan mahasiswa', 10000);
  const hapusIds = parseDaftarIdHapus(body.hapus_lampiran);
  const berkasBaru = files.map(metadataBerkasMulter);

  const existing = await pengumpulanModel.cariPengumpulanMahasiswa(materi.id_materi, idMahasiswa);
  if (existing?.nilai != null) {
    throw new AppError('Tugas sudah dinilai dan tidak dapat diubah', 400, 'VALIDATION_ERROR');
  }
  if (existing?.status === 'dikumpulkan') {
    throw new AppError('Tugas sudah dikumpulkan. Batalkan pengumpulan terlebih dahulu untuk mengubahnya.', 409, 'DUPLICATE_ENTRY');
  }

  let urlDihapus = [];
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    let idPengumpulan = existing?.id_pengumpulan || null;
    if (idPengumpulan) {
      const berkasLama = await pengumpulanModel.daftarLampiranPengumpulan(idPengumpulan, conn);
      const hapusSet = new Set(hapusIds);
      const sisaLama = berkasLama.filter((f) => !hapusSet.has(f.id_lampiran));
      if (sisaLama.length + berkasBaru.length < 1) {
        throw new AppError('Minimal satu berkas harus dilampirkan', 400, 'VALIDATION_ERROR');
      }

      if (hapusIds.length > 0) {
        const targetRows = await pengumpulanModel.cariUrlLampiranPengumpulanByIds(conn, idPengumpulan, hapusIds);
        urlDihapus = targetRows.map((r) => r.url);
        await pengumpulanModel.hapusLampiranPengumpulanByIds(conn, idPengumpulan, hapusIds);
      }
      await pengumpulanModel.ubahDraftJadiDikumpulkan(conn, idPengumpulan, catatan_mahasiswa);
    } else {
      if (berkasBaru.length < 1) {
        throw new AppError('Minimal satu berkas harus dilampirkan', 400, 'VALIDATION_ERROR');
      }
      idPengumpulan = await pengumpulanModel.buatPengumpulanDikumpulkan(conn, {
        id_materi: materi.id_materi,
        id_mahasiswa: idMahasiswa,
        catatan_mahasiswa,
      });
    }

    await pengumpulanModel.tambahLampiranPengumpulan(conn, idPengumpulan, berkasBaru);
    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  await hapusDaftarBerkas(urlDihapus);
  return getPengumpulanSayaMahasiswa(idMahasiswa, materi.id_materi);
}

export async function batalkanPengumpulanMahasiswa(idMahasiswa, idMateri) {
  const materiId = idPositif(idMateri, 'ID materi');
  const materi = await pengumpulanModel.cariMateriUntukMahasiswa(materiId, idMahasiswa);
  if (!materi) {
    throw new AppError('Tugas tidak ditemukan', 404, 'NOT_FOUND');
  }
  if (materi.tipe !== 'tugas') {
    throw new AppError('Materi bukan tugas', 400, 'VALIDATION_ERROR');
  }

  const existing = await pengumpulanModel.cariPengumpulanMahasiswa(materi.id_materi, idMahasiswa);
  if (!existing || existing.status !== 'dikumpulkan') {
    throw new AppError('Tugas belum dikumpulkan', 400, 'VALIDATION_ERROR');
  }
  if (existing.nilai != null) {
    throw new AppError('Tugas sudah dinilai dan tidak dapat dibatalkan', 400, 'VALIDATION_ERROR');
  }
  // Gunakan hasil evaluasi NOW() <= deadline dari MySQL agar tidak bergantung pada jam klien.
  if (!materi.sebelum_deadline) {
    throw new AppError('Batas waktu sudah lewat, pengumpulan tidak dapat dibatalkan', 400, 'VALIDATION_ERROR');
  }

  await pengumpulanModel.batalkanPengumpulanKeDraft(existing.id_pengumpulan);
  return getPengumpulanSayaMahasiswa(idMahasiswa, materi.id_materi);
}

export async function ambilLampiranPengumpulanUntukUnduh(user, idLampiran) {
  const lampiranId = idPositif(idLampiran, 'ID lampiran');
  const lampiran = await pengumpulanModel.cariLampiranPengumpulanUntukUnduh(lampiranId);
  if (!lampiran) {
    throw new AppError('Lampiran tidak ditemukan', 404, 'NOT_FOUND');
  }

  if (user.role === 'dosen') {
    if (lampiran.id_dosen !== user.id_dosen) {
      throw new AppError('Lampiran tidak ditemukan', 404, 'NOT_FOUND');
    }
    return lampiran;
  }

  if (lampiran.id_mahasiswa !== user.id_mahasiswa) {
    throw new AppError('Lampiran tidak ditemukan', 404, 'NOT_FOUND');
  }
  const peserta = await materiModel.cekPesertaKelas(lampiran.id_kelas, user.id_mahasiswa);
  if (!peserta) {
    throw new AppError('Lampiran tidak ditemukan', 404, 'NOT_FOUND');
  }
  return lampiran;
}
