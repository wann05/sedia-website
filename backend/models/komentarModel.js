import db from '../config/db.js';

export async function cariInfoMateri(idMateri) {
  const [rows] = await db.query(
    `SELECT mk.id_materi, mk.id_kelas, mk.tipe, k.id_dosen
     FROM materi_kelas mk
     JOIN kelas k ON k.id_kelas = mk.id_kelas
     WHERE mk.id_materi = ?
     LIMIT 1`,
    [idMateri],
  );
  return rows[0] || null;
}

export async function cariPengumpulanUntukKomentarDosen(idPengumpulan, idDosen) {
  const [rows] = await db.query(
    `SELECT pt.id_pengumpulan, pt.id_materi, pt.id_mahasiswa, mk.id_kelas, mk.tipe
     FROM pengumpulan_tugas pt
     JOIN materi_kelas mk ON mk.id_materi = pt.id_materi
     JOIN kelas k ON k.id_kelas = mk.id_kelas
     WHERE pt.id_pengumpulan = ? AND k.id_dosen = ?
     LIMIT 1`,
    [idPengumpulan, idDosen],
  );
  return rows[0] || null;
}

export async function adaRiwayatMahasiswaDiTugas(idMateri, idMahasiswa) {
  const [rows] = await db.query(
    `SELECT 1 FROM pengumpulan_tugas WHERE id_materi = ? AND id_mahasiswa = ?
     UNION
     SELECT 1 FROM komentar_pribadi WHERE id_materi = ? AND id_mahasiswa = ?
     LIMIT 1`,
    [idMateri, idMahasiswa, idMateri, idMahasiswa],
  );
  return rows.length > 0;
}

export async function daftarKomentarPribadi(idMateri, idMahasiswa) {
  const [rows] = await db.query(
    `SELECT kp.id_komentar, kp.id_materi, kp.id_mahasiswa, kp.id_pengirim AS id_user,
            kp.isi_komentar, kp.created_at,
            COALESCE(d.nama, m.nama, '-') AS nama,
            CASE WHEN u.role = 'dosen' THEN 'Dosen' ELSE 'Mahasiswa' END AS role
     FROM komentar_pribadi kp
     JOIN users u ON u.id_user = kp.id_pengirim
     LEFT JOIN dosen d ON d.id_user = u.id_user
     LEFT JOIN mahasiswa m ON m.id_user = u.id_user
     WHERE kp.id_materi = ? AND kp.id_mahasiswa = ?
     ORDER BY kp.created_at ASC, kp.id_komentar ASC`,
    [idMateri, idMahasiswa],
  );
  return rows;
}

export async function cariKomentarById(idKomentar) {
  const [rows] = await db.query(
    `SELECT kp.id_komentar, kp.id_materi, kp.id_mahasiswa, kp.id_pengirim AS id_user,
            kp.isi_komentar, kp.created_at,
            COALESCE(d.nama, m.nama, '-') AS nama,
            CASE WHEN u.role = 'dosen' THEN 'Dosen' ELSE 'Mahasiswa' END AS role
     FROM komentar_pribadi kp
     JOIN users u ON u.id_user = kp.id_pengirim
     LEFT JOIN dosen d ON d.id_user = u.id_user
     LEFT JOIN mahasiswa m ON m.id_user = u.id_user
     WHERE kp.id_komentar = ?
     LIMIT 1`,
    [idKomentar],
  );
  return rows[0] || null;
}

export async function tambahKomentarPribadi({ id_materi, id_mahasiswa, id_pengirim, isi_komentar }) {
  const [result] = await db.query(
    `INSERT INTO komentar_pribadi (id_materi, id_mahasiswa, id_pengirim, isi_komentar)
     VALUES (?, ?, ?, ?)`,
    [id_materi, id_mahasiswa, id_pengirim, isi_komentar],
  );
  return result.insertId;
}
