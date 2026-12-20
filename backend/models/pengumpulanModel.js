import db from '../config/db.js';

function normalisasiNilai(row) {
  if (!row) return row;
  return {
    ...row,
    nilai: row.nilai === null || row.nilai === undefined ? null : Number(row.nilai),
  };
}

export async function daftarTugasKelasDosen(idKelas) {
  const [[anggotaRow]] = await db.query(
    'SELECT COUNT(*) AS total FROM peserta_kelas WHERE id_kelas = ?',
    [idKelas],
  );
  const jumlahAnggota = Number(anggotaRow?.total ?? 0);

  const [rows] = await db.query(
    `SELECT mk.id_materi, mk.id_kelas, mk.tipe, mk.judul, mk.deskripsi, mk.deadline,
            mk.bobot_nilai, mk.created_at, mk.updated_at,
            COUNT(CASE WHEN pt.status = 'dikumpulkan' THEN 1 END) AS jumlah_mengumpulkan,
            COUNT(CASE WHEN pt.status = 'dikumpulkan' AND pn.id_penilaian IS NULL THEN 1 END) AS jumlah_belum_dinilai
     FROM materi_kelas mk
     LEFT JOIN pengumpulan_tugas pt ON pt.id_materi = mk.id_materi
     LEFT JOIN penilaian pn ON pn.id_pengumpulan = pt.id_pengumpulan
     WHERE mk.id_kelas = ? AND mk.tipe = 'tugas'
     GROUP BY mk.id_materi
     ORDER BY mk.created_at DESC, mk.id_materi DESC`,
    [idKelas],
  );

  return rows.map((r) => ({
    ...r,
    jumlah_mengumpulkan: Number(r.jumlah_mengumpulkan ?? 0),
    jumlah_anggota: jumlahAnggota,
    jumlah_belum_dinilai: Number(r.jumlah_belum_dinilai ?? 0),
  }));
}

export async function cariTugasMilikDosen(idMateri, idDosen) {
  const [rows] = await db.query(
    `SELECT mk.id_materi, mk.id_kelas, mk.tipe, mk.judul, mk.deskripsi, mk.deadline,
            mk.bobot_nilai, mk.created_at, mk.updated_at
     FROM materi_kelas mk
     JOIN kelas k ON k.id_kelas = mk.id_kelas
     WHERE mk.id_materi = ? AND mk.tipe = 'tugas' AND k.id_dosen = ?
     LIMIT 1`,
    [idMateri, idDosen],
  );
  return rows[0] || null;
}

export async function daftarPengumpulanTugas(idKelas, idMateri) {
  const [sudahRows] = await db.query(
    `SELECT pt.id_pengumpulan, pt.id_materi, pt.id_mahasiswa, pt.status,
            pt.waktu_pengumpulan, pt.catatan_mahasiswa, pt.created_at, pt.updated_at,
            pn.nilai, pn.catatan_dosen, pn.tanggal AS dinilai_pada,
            m.id_user, m.nama, m.nim, m.angkatan, u.email,
            (pk.id_peserta_kelas IS NOT NULL) AS masih_anggota
     FROM pengumpulan_tugas pt
     JOIN mahasiswa m ON m.id_mahasiswa = pt.id_mahasiswa
     JOIN users u ON u.id_user = m.id_user
     LEFT JOIN penilaian pn ON pn.id_pengumpulan = pt.id_pengumpulan
     LEFT JOIN peserta_kelas pk ON pk.id_kelas = ? AND pk.id_mahasiswa = pt.id_mahasiswa
     WHERE pt.id_materi = ? AND pt.status = 'dikumpulkan'
     ORDER BY pt.waktu_pengumpulan DESC, pt.id_pengumpulan DESC`,
    [idKelas, idMateri],
  );

  const [belumRows] = await db.query(
    `SELECT pk.id_mahasiswa, pk.tanggal_bergabung AS joined_at,
            m.id_user, m.nama, m.nim, m.angkatan, u.email,
            CASE WHEN pt.status = 'draft' THEN 'draft' ELSE 'belum' END AS status_pengumpulan
     FROM peserta_kelas pk
     JOIN mahasiswa m ON m.id_mahasiswa = pk.id_mahasiswa
     JOIN users u ON u.id_user = m.id_user
     LEFT JOIN pengumpulan_tugas pt ON pt.id_materi = ? AND pt.id_mahasiswa = pk.id_mahasiswa
     WHERE pk.id_kelas = ? AND (pt.id_pengumpulan IS NULL OR pt.status <> 'dikumpulkan')
     ORDER BY m.nama ASC`,
    [idMateri, idKelas],
  );

  const [[anggotaRow]] = await db.query(
    'SELECT COUNT(*) AS total FROM peserta_kelas WHERE id_kelas = ?',
    [idKelas],
  );

  return {
    sudah: sudahRows.map((r) => ({
      ...normalisasiNilai(r),
      masih_anggota: Boolean(r.masih_anggota),
    })),
    belum: belumRows,
    jumlah_anggota: Number(anggotaRow?.total ?? 0),
  };
}

export async function daftarLampiranPengumpulan(idPengumpulan, conn = db) {
  const [rows] = await conn.query(
    `SELECT id_lampiran, id_lampiran AS id_file, id_pengumpulan, nama_file
     FROM lampiran_pengumpulan
     WHERE id_pengumpulan = ?
     ORDER BY id_lampiran ASC`,
    [idPengumpulan],
  );
  return rows;
}

export async function cariProfilMahasiswaDiTugas(idKelas, idMateri, idMahasiswa) {
  const [rows] = await db.query(
    `SELECT m.id_mahasiswa, m.id_user, m.nama, m.nim, m.angkatan, u.email,
            (pk.id_peserta_kelas IS NOT NULL) AS masih_anggota
     FROM mahasiswa m
     JOIN users u ON u.id_user = m.id_user
     LEFT JOIN peserta_kelas pk ON pk.id_kelas = ? AND pk.id_mahasiswa = m.id_mahasiswa
     WHERE m.id_mahasiswa = ?
       AND (
         pk.id_peserta_kelas IS NOT NULL
         OR EXISTS (SELECT 1 FROM pengumpulan_tugas pt WHERE pt.id_materi = ? AND pt.id_mahasiswa = m.id_mahasiswa)
         OR EXISTS (SELECT 1 FROM komentar_pribadi kp WHERE kp.id_materi = ? AND kp.id_mahasiswa = m.id_mahasiswa)
       )
     LIMIT 1`,
    [idKelas, idMahasiswa, idMateri, idMateri],
  );
  if (!rows[0]) return null;
  return { ...rows[0], masih_anggota: Boolean(rows[0].masih_anggota) };
}

export async function cariPengumpulanMilikDosenById(idPengumpulan, idDosen) {
  const [rows] = await db.query(
    `SELECT pt.id_pengumpulan, pt.id_materi, pt.id_mahasiswa, pt.status,
            pt.waktu_pengumpulan, pt.catatan_mahasiswa, pt.created_at, pt.updated_at,
            pn.nilai, pn.catatan_dosen, pn.tanggal AS dinilai_pada
     FROM pengumpulan_tugas pt
     JOIN materi_kelas mk ON mk.id_materi = pt.id_materi
     JOIN kelas k ON k.id_kelas = mk.id_kelas
     LEFT JOIN penilaian pn ON pn.id_pengumpulan = pt.id_pengumpulan
     WHERE pt.id_pengumpulan = ? AND k.id_dosen = ?
     LIMIT 1`,
    [idPengumpulan, idDosen],
  );
  return normalisasiNilai(rows[0] || null);
}

export async function simpanPenilaian(idPengumpulan, { nilai, catatan_dosen }) {
  await db.query(
    `INSERT INTO penilaian (id_pengumpulan, nilai, catatan_dosen, tanggal)
     VALUES (?, ?, ?, NOW())
     ON DUPLICATE KEY UPDATE
       nilai = VALUES(nilai),
       catatan_dosen = VALUES(catatan_dosen),
       tanggal = NOW()`,
    [idPengumpulan, nilai, catatan_dosen],
  );
}

// === Query sisi mahasiswa ===

export async function daftarKelasMahasiswa(idMahasiswa) {
  const [rows] = await db.query(
    `SELECT k.id_kelas, k.id_dosen, k.nama_kelas, k.kode_kelas, k.semester, k.tahun_ajaran, k.created_at,
            d.id_user AS dosen_id_user, d.nama AS dosen_nama, d.nip AS dosen_nip, ud.email AS dosen_email,
            (SELECT COUNT(*) FROM peserta_kelas pk2 WHERE pk2.id_kelas = k.id_kelas) AS jumlah_anggota,
            (SELECT COUNT(*)
             FROM materi_kelas mk
             LEFT JOIN pengumpulan_tugas pt ON pt.id_materi = mk.id_materi
               AND pt.id_mahasiswa = ?
               AND pt.status = 'dikumpulkan'
             WHERE mk.id_kelas = k.id_kelas AND mk.tipe = 'tugas' AND pt.id_pengumpulan IS NULL
            ) AS jumlah_tugas_belum_dikumpulkan
     FROM peserta_kelas pk
     JOIN kelas k ON k.id_kelas = pk.id_kelas
     JOIN dosen d ON d.id_dosen = k.id_dosen
     JOIN users ud ON ud.id_user = d.id_user
     WHERE pk.id_mahasiswa = ?
     ORDER BY pk.tanggal_bergabung DESC, k.id_kelas DESC`,
    [idMahasiswa, idMahasiswa],
  );
  return rows;
}

export async function cariDetailKelasMahasiswa(idKelas, idMahasiswa) {
  const [rows] = await db.query(
    `SELECT k.id_kelas, k.id_dosen, k.nama_kelas, k.kode_kelas, k.semester, k.tahun_ajaran, k.created_at,
            d.id_user AS dosen_id_user, d.nama AS dosen_nama, d.nip AS dosen_nip, ud.email AS dosen_email,
            (SELECT COUNT(*) FROM peserta_kelas pk2 WHERE pk2.id_kelas = k.id_kelas) AS jumlah_anggota,
            (SELECT COUNT(*)
             FROM materi_kelas mk
             LEFT JOIN pengumpulan_tugas pt ON pt.id_materi = mk.id_materi
               AND pt.id_mahasiswa = ?
               AND pt.status = 'dikumpulkan'
             WHERE mk.id_kelas = k.id_kelas AND mk.tipe = 'tugas' AND pt.id_pengumpulan IS NULL
            ) AS jumlah_tugas_belum_dikumpulkan
     FROM peserta_kelas pk
     JOIN kelas k ON k.id_kelas = pk.id_kelas
     JOIN dosen d ON d.id_dosen = k.id_dosen
     JOIN users ud ON ud.id_user = d.id_user
     WHERE pk.id_kelas = ? AND pk.id_mahasiswa = ?
     LIMIT 1`,
    [idMahasiswa, idKelas, idMahasiswa],
  );
  return rows[0] || null;
}

export async function gabungKelas(idKelas, idMahasiswa) {
  await db.query(
    'INSERT INTO peserta_kelas (id_kelas, id_mahasiswa) VALUES (?, ?)',
    [idKelas, idMahasiswa],
  );
}

export async function cariDosenKelas(idKelas) {
  const [rows] = await db.query(
    `SELECT d.id_dosen, d.id_user, d.nip, d.nama, u.email
     FROM kelas k
     JOIN dosen d ON d.id_dosen = k.id_dosen
     JOIN users u ON u.id_user = d.id_user
     WHERE k.id_kelas = ?`,
    [idKelas],
  );
  return rows;
}

export async function daftarMateriMahasiswa(idKelas, idMahasiswa) {
  const [materiRows] = await db.query(
    `SELECT id_materi, id_kelas, tipe, judul, deskripsi, deadline, bobot_nilai, created_at, updated_at
     FROM materi_kelas
     WHERE id_kelas = ?
     ORDER BY created_at DESC, id_materi DESC`,
    [idKelas],
  );
  if (materiRows.length === 0) return [];

  const materiIds = materiRows.map((m) => m.id_materi);
  const [lampiranMateriRows] = await db.query(
    `SELECT id_lampiran, id_lampiran AS id_file, id_materi, nama_file
     FROM lampiran_materi
     WHERE id_materi IN (?)
     ORDER BY id_lampiran ASC`,
    [materiIds],
  );

  const [pengumpulanRows] = await db.query(
    `SELECT pt.id_pengumpulan, pt.id_materi, pt.id_mahasiswa, pt.status,
            pt.waktu_pengumpulan, pt.catatan_mahasiswa, pt.created_at, pt.updated_at,
            pn.nilai, pn.catatan_dosen, pn.tanggal AS dinilai_pada
     FROM pengumpulan_tugas pt
     LEFT JOIN penilaian pn ON pn.id_pengumpulan = pt.id_pengumpulan
     WHERE pt.id_materi IN (?) AND pt.id_mahasiswa = ?`,
    [materiIds, idMahasiswa],
  );

  const lampiranPengumpulanById = new Map();
  if (pengumpulanRows.length > 0) {
    const pengumpulanIds = pengumpulanRows.map((p) => p.id_pengumpulan);
    const [lpRows] = await db.query(
      `SELECT id_lampiran, id_lampiran AS id_file, id_pengumpulan, nama_file
       FROM lampiran_pengumpulan
       WHERE id_pengumpulan IN (?)
       ORDER BY id_lampiran ASC`,
      [pengumpulanIds],
    );
    for (const lp of lpRows) {
      const list = lampiranPengumpulanById.get(lp.id_pengumpulan) || [];
      list.push(lp);
      lampiranPengumpulanById.set(lp.id_pengumpulan, list);
    }
  }

  const lampiranMateriById = new Map();
  for (const lm of lampiranMateriRows) {
    const list = lampiranMateriById.get(lm.id_materi) || [];
    list.push(lm);
    lampiranMateriById.set(lm.id_materi, list);
  }

  const pengumpulanByMateri = new Map();
  for (const p of pengumpulanRows) {
    pengumpulanByMateri.set(p.id_materi, {
      ...normalisasiNilai(p),
      lampiran: lampiranPengumpulanById.get(p.id_pengumpulan) || [],
    });
  }

  return materiRows.map((m) => {
    const lampiran = lampiranMateriById.get(m.id_materi) || [];
    return {
      ...m,
      lampiran,
      jumlah_lampiran: lampiran.length,
      pengumpulan_saya: pengumpulanByMateri.get(m.id_materi) || null,
    };
  });
}

export async function cariMateriUntukMahasiswa(idMateri, idMahasiswa) {
  const [rows] = await db.query(
    `SELECT mk.id_materi, mk.id_kelas, mk.tipe, mk.judul, mk.deskripsi, mk.deadline,
            mk.bobot_nilai, mk.created_at, mk.updated_at,
            d.id_dosen, d.id_user AS dosen_id_user, d.nip AS dosen_nip, d.nama AS dosen_nama, ud.email AS dosen_email,
            (NOW() <= mk.deadline) AS sebelum_deadline
     FROM materi_kelas mk
     JOIN kelas k ON k.id_kelas = mk.id_kelas
     JOIN peserta_kelas pk ON pk.id_kelas = k.id_kelas AND pk.id_mahasiswa = ?
     JOIN dosen d ON d.id_dosen = k.id_dosen
     JOIN users ud ON ud.id_user = d.id_user
     WHERE mk.id_materi = ?
     LIMIT 1`,
    [idMahasiswa, idMateri],
  );
  return rows[0] || null;
}

export async function cariPengumpulanMahasiswa(idMateri, idMahasiswa, conn = db) {
  const [rows] = await conn.query(
    `SELECT pt.id_pengumpulan, pt.id_materi, pt.id_mahasiswa, pt.status,
            pt.waktu_pengumpulan, pt.catatan_mahasiswa, pt.created_at, pt.updated_at,
            pn.nilai, pn.catatan_dosen, pn.tanggal AS dinilai_pada
     FROM pengumpulan_tugas pt
     LEFT JOIN penilaian pn ON pn.id_pengumpulan = pt.id_pengumpulan
     WHERE pt.id_materi = ? AND pt.id_mahasiswa = ?
     LIMIT 1`,
    [idMateri, idMahasiswa],
  );
  return normalisasiNilai(rows[0] || null);
}

export async function buatPengumpulanDikumpulkan(conn, { id_materi, id_mahasiswa, catatan_mahasiswa }) {
  const [result] = await conn.query(
    `INSERT INTO pengumpulan_tugas (id_materi, id_mahasiswa, status, waktu_pengumpulan, catatan_mahasiswa)
     VALUES (?, ?, 'dikumpulkan', NOW(), ?)`,
    [id_materi, id_mahasiswa, catatan_mahasiswa],
  );
  return result.insertId;
}

export async function ubahDraftJadiDikumpulkan(conn, idPengumpulan, catatanMahasiswa) {
  await conn.query(
    `UPDATE pengumpulan_tugas
     SET status = 'dikumpulkan', waktu_pengumpulan = NOW(), catatan_mahasiswa = ?, updated_at = NOW()
     WHERE id_pengumpulan = ?`,
    [catatanMahasiswa, idPengumpulan],
  );
}

export async function batalkanPengumpulanKeDraft(idPengumpulan) {
  await db.query(
    `UPDATE pengumpulan_tugas
     SET status = 'draft', waktu_pengumpulan = NULL, updated_at = NOW()
     WHERE id_pengumpulan = ?`,
    [idPengumpulan],
  );
}

export async function tambahLampiranPengumpulan(conn, idPengumpulan, berkasList) {
  if (!berkasList.length) return;
  const values = berkasList.map((f) => [idPengumpulan, f.nama_file, f.url]);
  await conn.query(
    'INSERT INTO lampiran_pengumpulan (id_pengumpulan, nama_file, url) VALUES ?',
    [values],
  );
}

export async function cariUrlLampiranPengumpulanByIds(conn, idPengumpulan, ids) {
  if (!ids.length) return [];
  const [rows] = await conn.query(
    'SELECT id_lampiran, url FROM lampiran_pengumpulan WHERE id_pengumpulan = ? AND id_lampiran IN (?)',
    [idPengumpulan, ids],
  );
  return rows;
}

export async function hapusLampiranPengumpulanByIds(conn, idPengumpulan, ids) {
  if (!ids.length) return;
  await conn.query(
    'DELETE FROM lampiran_pengumpulan WHERE id_pengumpulan = ? AND id_lampiran IN (?)',
    [idPengumpulan, ids],
  );
}

export async function cariLampiranPengumpulanUntukUnduh(idLampiran) {
  const [rows] = await db.query(
    `SELECT lp.id_lampiran, lp.id_pengumpulan, lp.nama_file, lp.url,
            pt.id_mahasiswa, mk.id_kelas, k.id_dosen
     FROM lampiran_pengumpulan lp
     JOIN pengumpulan_tugas pt ON pt.id_pengumpulan = lp.id_pengumpulan
     JOIN materi_kelas mk ON mk.id_materi = pt.id_materi
     JOIN kelas k ON k.id_kelas = mk.id_kelas
     WHERE lp.id_lampiran = ?
     LIMIT 1`,
    [idLampiran],
  );
  return rows[0] || null;
}
