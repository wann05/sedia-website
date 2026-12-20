import db from '../config/db.js';

export async function cariUserByEmail(email) {
  const [rows] = await db.query(
    'SELECT id_user, email, password_hash, role FROM users WHERE email = ? LIMIT 1',
    [email],
  );
  return rows[0] || null;
}

export async function cariUserById(id_user) {
  const [rows] = await db.query(
    'SELECT id_user, email, role FROM users WHERE id_user = ? LIMIT 1',
    [id_user],
  );
  return rows[0] || null;
}

export async function cariProfilDosen(id_user) {
  const [rows] = await db.query(
    `SELECT d.id_dosen, d.id_user, d.nama, d.nip, u.email
     FROM dosen d
     JOIN users u ON u.id_user = d.id_user
     WHERE d.id_user = ? LIMIT 1`,
    [id_user],
  );
  return rows[0] || null;
}

export async function cariProfilMahasiswa(id_user) {
  const [rows] = await db.query(
    `SELECT m.id_mahasiswa, m.id_user, m.nama, m.nim, m.angkatan, u.email
     FROM mahasiswa m
     JOIN users u ON u.id_user = m.id_user
     WHERE m.id_user = ? LIMIT 1`,
    [id_user],
  );
  return rows[0] || null;
}
