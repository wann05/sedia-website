import db from '../config/db.js';

export async function daftarMateriKelas(idKelas, tipe = null) {
  const params = [idKelas];
  let filterTipe = '';
  if (tipe) {
    filterTipe = 'AND tipe = ?';
    params.push(tipe);
  }

  const [rows] = await db.query(
    `SELECT id_materi, id_kelas, tipe, judul, deskripsi, deadline, bobot_nilai, created_at, updated_at
     FROM materi_kelas
     WHERE id_kelas = ? ${filterTipe}
     ORDER BY updated_at DESC, id_materi DESC`,
    params,
  );
  if (rows.length === 0) return [];

  const ids = rows.map((r) => r.id_materi);
  const [lampiranRows] = await db.query(
    `SELECT id_lampiran, id_lampiran AS id_file, id_materi, nama_file
     FROM lampiran_materi
     WHERE id_materi IN (?)
     ORDER BY id_lampiran ASC`,
    [ids],
  );

  const byMateri = new Map();
  for (const l of lampiranRows) {
    const list = byMateri.get(l.id_materi) || [];
    list.push(l);
    byMateri.set(l.id_materi, list);
  }

  return rows.map((m) => {
    const lampiran = byMateri.get(m.id_materi) || [];
    return {
      ...m,
      jumlah_lampiran: lampiran.length,
      lampiran,
    };
  });
}

export async function cariMateriMilikDosen(idMateri, idDosen) {
  const [rows] = await db.query(
    `SELECT mk.id_materi, mk.id_kelas, mk.tipe, mk.judul, mk.deskripsi, mk.deadline, mk.bobot_nilai,
            mk.created_at, mk.updated_at
     FROM materi_kelas mk
     JOIN kelas k ON k.id_kelas = mk.id_kelas
     WHERE mk.id_materi = ? AND k.id_dosen = ?
     LIMIT 1`,
    [idMateri, idDosen],
  );
  return rows[0] || null;
}

export async function daftarLampiranMateri(idMateri, conn = db) {
  const [rows] = await conn.query(
    `SELECT id_lampiran, id_lampiran AS id_file, id_materi, nama_file
     FROM lampiran_materi
     WHERE id_materi = ?
     ORDER BY id_lampiran ASC`,
    [idMateri],
  );
  return rows;
}

export async function tambahMateri(conn, { id_kelas, tipe, judul, deskripsi, deadline, bobot_nilai }) {
  const [result] = await conn.query(
    `INSERT INTO materi_kelas (id_kelas, tipe, judul, deskripsi, deadline, bobot_nilai)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id_kelas, tipe, judul, deskripsi, deadline, bobot_nilai],
  );
  return result.insertId;
}

export async function ubahMateri(conn, idMateri, { judul, deskripsi, deadline, bobot_nilai }) {
  await conn.query(
    `UPDATE materi_kelas
     SET judul = ?, deskripsi = ?, deadline = ?, bobot_nilai = ?, updated_at = NOW()
     WHERE id_materi = ?`,
    [judul, deskripsi, deadline, bobot_nilai, idMateri],
  );
}

export async function tambahLampiranMateri(conn, idMateri, berkasList) {
  if (!berkasList.length) return;
  const values = berkasList.map((f) => [idMateri, f.nama_file, f.url]);
  await conn.query(
    'INSERT INTO lampiran_materi (id_materi, nama_file, url) VALUES ?',
    [values],
  );
}

export async function cariUrlLampiranMateriByIds(conn, idMateri, ids) {
  if (!ids.length) return [];
  const [rows] = await conn.query(
    'SELECT id_lampiran, url FROM lampiran_materi WHERE id_materi = ? AND id_lampiran IN (?)',
    [idMateri, ids],
  );
  return rows;
}

export async function hapusLampiranMateriByIds(conn, idMateri, ids) {
  if (!ids.length) return;
  await conn.query(
    'DELETE FROM lampiran_materi WHERE id_materi = ? AND id_lampiran IN (?)',
    [idMateri, ids],
  );
}

export async function daftarSemuaUrlMateri(idMateri) {
  const [materiRows] = await db.query(
    'SELECT url FROM lampiran_materi WHERE id_materi = ?',
    [idMateri],
  );
  const [pengumpulanRows] = await db.query(
    `SELECT lp.url
     FROM lampiran_pengumpulan lp
     JOIN pengumpulan_tugas pt ON pt.id_pengumpulan = lp.id_pengumpulan
     WHERE pt.id_materi = ?`,
    [idMateri],
  );
  return [...materiRows, ...pengumpulanRows].map((r) => r.url).filter(Boolean);
}

export async function hapusMateri(idMateri) {
  const [result] = await db.query('DELETE FROM materi_kelas WHERE id_materi = ?', [idMateri]);
  return result.affectedRows > 0;
}

export async function cariLampiranMateriUntukUnduh(idLampiran) {
  const [rows] = await db.query(
    `SELECT lm.id_lampiran, lm.id_materi, lm.nama_file, lm.url, mk.id_kelas, k.id_dosen
     FROM lampiran_materi lm
     JOIN materi_kelas mk ON mk.id_materi = lm.id_materi
     JOIN kelas k ON k.id_kelas = mk.id_kelas
     WHERE lm.id_lampiran = ?
     LIMIT 1`,
    [idLampiran],
  );
  return rows[0] || null;
}

export async function cekPesertaKelas(idKelas, idMahasiswa) {
  const [rows] = await db.query(
    'SELECT 1 FROM peserta_kelas WHERE id_kelas = ? AND id_mahasiswa = ? LIMIT 1',
    [idKelas, idMahasiswa],
  );
  return rows.length > 0;
}
