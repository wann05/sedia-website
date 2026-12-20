import db from '../config/db.js';

export async function daftarKelasDosen(idDosen) {
  const [rows] = await db.query(
    `SELECT k.id_kelas, k.id_dosen, k.nama_kelas, k.kode_kelas, k.semester, k.tahun_ajaran, k.created_at,
            COUNT(pk.id_peserta_kelas) AS jumlah_anggota
     FROM kelas k
     LEFT JOIN peserta_kelas pk ON pk.id_kelas = k.id_kelas
     WHERE k.id_dosen = ?
     GROUP BY k.id_kelas
     ORDER BY k.created_at DESC, k.id_kelas DESC`,
    [idDosen],
  );
  return rows;
}

export async function cariKelasMilikDosen(idKelas, idDosen) {
  const [rows] = await db.query(
    `SELECT k.id_kelas, k.id_dosen, k.nama_kelas, k.kode_kelas, k.semester, k.tahun_ajaran, k.created_at,
            COUNT(pk.id_peserta_kelas) AS jumlah_anggota
     FROM kelas k
     LEFT JOIN peserta_kelas pk ON pk.id_kelas = k.id_kelas
     WHERE k.id_kelas = ? AND k.id_dosen = ?
     GROUP BY k.id_kelas
     LIMIT 1`,
    [idKelas, idDosen],
  );
  return rows[0] || null;
}

export async function cariKelasByKode(kodeKelas) {
  const [rows] = await db.query(
    `SELECT id_kelas, id_dosen, nama_kelas, kode_kelas, semester, tahun_ajaran, created_at
     FROM kelas
     WHERE UPPER(kode_kelas) = UPPER(?)
     LIMIT 1`,
    [kodeKelas],
  );
  return rows[0] || null;
}

export async function buatKelas({ id_dosen, nama_kelas, kode_kelas, semester, tahun_ajaran }) {
  const [result] = await db.query(
    `INSERT INTO kelas (id_dosen, nama_kelas, kode_kelas, semester, tahun_ajaran)
     VALUES (?, ?, ?, ?, ?)`,
    [id_dosen, nama_kelas, kode_kelas, semester, tahun_ajaran],
  );
  return result.insertId;
}

export async function daftarUrlLampiranKelas(idKelas) {
  const [materiRows] = await db.query(
    `SELECT lm.url
     FROM lampiran_materi lm
     JOIN materi_kelas mk ON mk.id_materi = lm.id_materi
     WHERE mk.id_kelas = ?`,
    [idKelas],
  );
  const [pengumpulanRows] = await db.query(
    `SELECT lp.url
     FROM lampiran_pengumpulan lp
     JOIN pengumpulan_tugas pt ON pt.id_pengumpulan = lp.id_pengumpulan
     JOIN materi_kelas mk ON mk.id_materi = pt.id_materi
     WHERE mk.id_kelas = ?`,
    [idKelas],
  );
  return [...materiRows, ...pengumpulanRows].map((row) => row.url).filter(Boolean);
}

export async function daftarIdMateriKelas(idKelas) {
  const [rows] = await db.query(
    'SELECT id_materi FROM materi_kelas WHERE id_kelas = ?',
    [idKelas],
  );
  return rows.map((r) => r.id_materi);
}

export async function hapusKelas(idKelas, idDosen) {
  const [result] = await db.query(
    'DELETE FROM kelas WHERE id_kelas = ? AND id_dosen = ?',
    [idKelas, idDosen],
  );
  return result.affectedRows > 0;
}

export async function daftarAnggotaKelas(idKelas) {
  const [rows] = await db.query(
    `SELECT pk.id_kelas, pk.id_mahasiswa, pk.tanggal_bergabung AS joined_at,
            m.id_user, m.nama, m.nim, m.angkatan, u.email
     FROM peserta_kelas pk
     JOIN mahasiswa m ON m.id_mahasiswa = pk.id_mahasiswa
     JOIN users u ON u.id_user = m.id_user
     WHERE pk.id_kelas = ?
     ORDER BY m.nama ASC`,
    [idKelas],
  );
  return rows;
}

export async function cariMahasiswaDiKelas(idKelas, idMahasiswa) {
  const [rows] = await db.query(
    `SELECT pk.id_peserta_kelas, m.id_user
     FROM peserta_kelas pk
     JOIN mahasiswa m ON m.id_mahasiswa = pk.id_mahasiswa
     WHERE pk.id_kelas = ? AND pk.id_mahasiswa = ?
     LIMIT 1`,
    [idKelas, idMahasiswa],
  );
  return rows[0] || null;
}

export async function keluarkanMahasiswa(idKelas, idMahasiswa) {
  const [result] = await db.query(
    'DELETE FROM peserta_kelas WHERE id_kelas = ? AND id_mahasiswa = ?',
    [idKelas, idMahasiswa],
  );
  return result.affectedRows > 0;
}
