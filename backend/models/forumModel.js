import db from '../config/db.js';

export async function cekAksesDosenKelas(idKelas, idDosen) {
  const [rows] = await db.query(
    'SELECT 1 FROM kelas WHERE id_kelas = ? AND id_dosen = ? LIMIT 1',
    [idKelas, idDosen],
  );
  return rows.length > 0;
}

export async function daftarPesanForum(idKelas) {
  const [rows] = await db.query(
    `SELECT fp.id_pesan, fp.id_kelas, fp.id_pengirim AS id_user,
            fp.isi_pesan, fp.created_at,
            COALESCE(d.nama, m.nama, '-') AS nama,
            CASE WHEN u.role = 'dosen' THEN 'Dosen' ELSE 'Mahasiswa' END AS role
     FROM forum_pesan fp
     JOIN users u ON u.id_user = fp.id_pengirim
     LEFT JOIN dosen d ON d.id_user = u.id_user
     LEFT JOIN mahasiswa m ON m.id_user = u.id_user
     WHERE fp.id_kelas = ?
     ORDER BY fp.created_at ASC, fp.id_pesan ASC`,
    [idKelas],
  );
  return rows;
}

export async function cariPesanForumById(idPesan) {
  const [rows] = await db.query(
    `SELECT fp.id_pesan, fp.id_kelas, fp.id_pengirim AS id_user,
            fp.isi_pesan, fp.created_at,
            COALESCE(d.nama, m.nama, '-') AS nama,
            CASE WHEN u.role = 'dosen' THEN 'Dosen' ELSE 'Mahasiswa' END AS role
     FROM forum_pesan fp
     JOIN users u ON u.id_user = fp.id_pengirim
     LEFT JOIN dosen d ON d.id_user = u.id_user
     LEFT JOIN mahasiswa m ON m.id_user = u.id_user
     WHERE fp.id_pesan = ?
     LIMIT 1`,
    [idPesan],
  );
  return rows[0] || null;
}

export async function tambahPesanForum({ id_kelas, id_pengirim, isi_pesan }) {
  const [result] = await db.query(
    `INSERT INTO forum_pesan (id_kelas, id_pengirim, isi_pesan)
     VALUES (?, ?, ?)`,
    [id_kelas, id_pengirim, isi_pesan],
  );
  return result.insertId;
}
