// Penyimpanan data dummy di memori. Data kembali ke awal saat halaman dimuat ulang.

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));
let seq = 300;
const nextId = () => ++seq;
const clone = (v) => JSON.parse(JSON.stringify(v));

const hariIni = new Date();
function waktu(offsetHari, jam = 23, menit = 59) {
  const d = new Date(hariIni);
  d.setDate(d.getDate() + offsetHari);
  d.setHours(jam, menit, 0, 0);
  return d.toISOString();
}

const db = {
  users: [
    { id_user: 1, nama: 'Dr. Budi Santoso, M.Kom.', email: 'budi@sedia.ac.id', role: 'dosen' },
    { id_user: 2, nama: 'Siti Rahmawati', email: 'siti@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 3, nama: 'Andi Pratama', email: 'andi@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 4, nama: 'Dewi Lestari', email: 'dewi@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 5, nama: 'Rizky Maulana', email: 'rizky@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 6, nama: 'Ahmad Fauzi', email: 'ahmad@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 7, nama: 'Fajar Hidayat', email: 'fajar@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 8, nama: 'Lina Marlina', email: 'lina@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 9, nama: 'Agus Wijaya', email: 'agus@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 10, nama: 'Rina Kurnia', email: 'rina@sedia.ac.id', role: 'mahasiswa' },
    { id_user: 11, nama: 'Hendra Saputra', email: 'hendra@sedia.ac.id', role: 'mahasiswa' },
  ],
  dosen: [{ id_dosen: 1, id_user: 1, nip: '196812312001011001', nidn: '0123456789' }],
  mahasiswa: [
    { id_mahasiswa: 1, id_user: 6, nim: '2301001', angkatan: 2023 },
    { id_mahasiswa: 2, id_user: 2, nim: '2301002', angkatan: 2023 },
    { id_mahasiswa: 3, id_user: 3, nim: '2301003', angkatan: 2023 },
    { id_mahasiswa: 4, id_user: 4, nim: '2301004', angkatan: 2023 },
    { id_mahasiswa: 5, id_user: 5, nim: '2201005', angkatan: 2022 },
    { id_mahasiswa: 6, id_user: 7, nim: '2201006', angkatan: 2022 },
    { id_mahasiswa: 7, id_user: 8, nim: '2301007', angkatan: 2023 },
    { id_mahasiswa: 8, id_user: 9, nim: '2301008', angkatan: 2023 },
    { id_mahasiswa: 9, id_user: 10, nim: '2201009', angkatan: 2022 },
    { id_mahasiswa: 10, id_user: 11, nim: '2301010', angkatan: 2023 },
  ],
  kelas: [
    { id_kelas: 1, id_dosen: 1, nama_kelas: 'Basis Data A', kode_kelas: 'BD24A1', semester: 'Ganjil', tahun_ajaran: '2026/2027', created_at: waktu(-140, 8, 0) },
    { id_kelas: 2, id_dosen: 1, nama_kelas: 'Basis Data B', kode_kelas: 'BD24B2', semester: 'Ganjil', tahun_ajaran: '2026/2027', created_at: waktu(-140, 9, 0) },
    { id_kelas: 3, id_dosen: 1, nama_kelas: 'Pemrograman Web A', kode_kelas: 'PWA301', semester: 'Genap', tahun_ajaran: '2025/2026', created_at: waktu(-300, 8, 0) },
  ],
  kelas_anggota: [
    { id_kelas: 1, id_mahasiswa: 1, joined_at: waktu(-138, 8, 0) },
    { id_kelas: 1, id_mahasiswa: 2, joined_at: waktu(-138, 9, 0) },
    { id_kelas: 1, id_mahasiswa: 3, joined_at: waktu(-137, 8, 0) },
    { id_kelas: 1, id_mahasiswa: 4, joined_at: waktu(-137, 10, 0) },
    { id_kelas: 1, id_mahasiswa: 5, joined_at: waktu(-136, 8, 0) },
    { id_kelas: 2, id_mahasiswa: 6, joined_at: waktu(-138, 8, 0) },
    { id_kelas: 2, id_mahasiswa: 7, joined_at: waktu(-138, 9, 30) },
    { id_kelas: 2, id_mahasiswa: 8, joined_at: waktu(-137, 8, 0) },
    { id_kelas: 2, id_mahasiswa: 9, joined_at: waktu(-136, 8, 0) },
    { id_kelas: 3, id_mahasiswa: 1, joined_at: waktu(-299, 8, 0) },
    { id_kelas: 3, id_mahasiswa: 2, joined_at: waktu(-299, 9, 0) },
    { id_kelas: 3, id_mahasiswa: 6, joined_at: waktu(-298, 8, 0) },
    { id_kelas: 3, id_mahasiswa: 10, joined_at: waktu(-298, 10, 0) },
  ],
  materi: [
    { id_materi: 1, id_kelas: 1, tipe: 'materi', judul: 'Pengantar Basis Data', deskripsi: 'Konsep dasar basis data, DBMS, dan model data.', deadline: null, bobot_nilai: null, created_at: waktu(-130, 8, 0), updated_at: waktu(-130, 8, 0) },
    { id_materi: 2, id_kelas: 1, tipe: 'materi', judul: 'Entity Relationship Diagram', deskripsi: 'Membuat ERD dari studi kasus sederhana.', deadline: null, bobot_nilai: null, created_at: waktu(-123, 8, 0), updated_at: waktu(-122, 9, 0) },
    { id_materi: 3, id_kelas: 1, tipe: 'tugas', judul: 'Tugas 1 - ERD Perpustakaan', deskripsi: 'Buat ERD untuk sistem perpustakaan kampus.', deadline: waktu(5), bobot_nilai: 20, created_at: waktu(-120, 8, 0), updated_at: waktu(-120, 8, 0) },
    { id_materi: 4, id_kelas: 1, tipe: 'tugas', judul: 'Tugas 2 - Normalisasi', deskripsi: 'Lakukan normalisasi sampai 3NF dari tabel yang diberikan.', deadline: waktu(-10), bobot_nilai: 25, created_at: waktu(-110, 8, 0), updated_at: waktu(-110, 8, 0) },
    { id_materi: 5, id_kelas: 2, tipe: 'materi', judul: 'Pengenalan SQL', deskripsi: 'DDL dan DML dasar pada MySQL.', deadline: null, bobot_nilai: null, created_at: waktu(-128, 8, 0), updated_at: waktu(-128, 8, 0) },
    { id_materi: 6, id_kelas: 2, tipe: 'tugas', judul: 'Tugas 1 - Query Dasar', deskripsi: 'Kerjakan 10 soal query SELECT.', deadline: waktu(8), bobot_nilai: 15, created_at: waktu(-120, 8, 0), updated_at: waktu(-120, 8, 0) },
    { id_materi: 7, id_kelas: 3, tipe: 'materi', judul: 'HTML dan CSS Dasar', deskripsi: 'Struktur halaman web dan styling dasar.', deadline: null, bobot_nilai: null, created_at: waktu(-285, 8, 0), updated_at: waktu(-285, 8, 0) },
    { id_materi: 8, id_kelas: 3, tipe: 'tugas', judul: 'Tugas 1 - Landing Page', deskripsi: 'Buat landing page sederhana dengan HTML dan CSS.', deadline: waktu(-20), bobot_nilai: 30, created_at: waktu(-280, 8, 0), updated_at: waktu(-280, 8, 0) },
    { id_materi: 9, id_kelas: 1, tipe: 'tugas', judul: 'Tugas 3 - SQL Lanjutan', deskripsi: 'Kerjakan latihan JOIN dan subquery.', deadline: waktu(3), bobot_nilai: 20, created_at: waktu(-80, 8, 0), updated_at: waktu(-80, 8, 0) },
    { id_materi: 10, id_kelas: 1, tipe: 'tugas', judul: 'Tugas 4 - Studi Kasus', deskripsi: 'Analisis kebutuhan sistem akademik.', deadline: waktu(-2), bobot_nilai: 20, created_at: waktu(-70, 8, 0), updated_at: waktu(-70, 8, 0) },
    { id_materi: 11, id_kelas: 1, tipe: 'tugas', judul: 'Tugas 5 - Desain Tabel', deskripsi: 'Rancang tabel untuk sistem pendaftaran.', deadline: waktu(7), bobot_nilai: 15, created_at: waktu(-60, 8, 0), updated_at: waktu(-60, 8, 0) },
    { id_materi: 12, id_kelas: 1, tipe: 'tugas', judul: 'Tugas 6 - Query Optimasi', deskripsi: 'Optimalkan query yang diberikan.', deadline: waktu(-8), bobot_nilai: 15, created_at: waktu(-50, 8, 0), updated_at: waktu(-50, 8, 0) },
  ],
  materi_file: [
    { id_file: 1, id_materi: 1, nama_file: '01-pengantar-basis-data.pdf' },
    { id_file: 2, id_materi: 2, nama_file: '02-erd-slide.pdf' },
    { id_file: 3, id_materi: 2, nama_file: 'contoh-erd.png' },
    { id_file: 4, id_materi: 3, nama_file: 'soal-tugas-1.pdf' },
    { id_file: 5, id_materi: 4, nama_file: 'soal-normalisasi.pdf' },
    { id_file: 6, id_materi: 5, nama_file: 'pengenalan-sql.pdf' },
    { id_file: 7, id_materi: 8, nama_file: 'brief-landing-page.pdf' },
    { id_file: 8, id_materi: 9, nama_file: 'soal-sql-lanjutan.pdf' },
    { id_file: 9, id_materi: 10, nama_file: 'studi-kasus.pdf' },
    { id_file: 10, id_materi: 11, nama_file: 'tabel-acuan.xlsx' },
    { id_file: 11, id_materi: 12, nama_file: 'query-optimasi.sql' },
  ],
  pengumpulan: [
    { id_pengumpulan: 1, id_materi: 4, id_mahasiswa: 1, status: 'dikumpulkan', catatan_mahasiswa: 'Sudah saya kerjakan sesuai instruksi.', waktu_pengumpulan: waktu(-12, 20, 0), nilai: 90, catatan_dosen: 'Bagus, normalisasi sudah tepat.', dinilai_pada: waktu(-11, 10, 0) },
    { id_pengumpulan: 2, id_materi: 4, id_mahasiswa: 2, status: 'dikumpulkan', catatan_mahasiswa: 'Mohon dicek pak.', waktu_pengumpulan: waktu(-9, 8, 30), nilai: null, catatan_dosen: null, dinilai_pada: null },
    { id_pengumpulan: 3, id_materi: 4, id_mahasiswa: 3, status: 'draft', catatan_mahasiswa: 'Masih dikerjakan.', waktu_pengumpulan: null, nilai: null, catatan_dosen: null, dinilai_pada: null },
    { id_pengumpulan: 4, id_materi: 3, id_mahasiswa: 1, status: 'dikumpulkan', catatan_mahasiswa: 'ERD perpustakaan.', waktu_pengumpulan: waktu(-1, 10, 0), nilai: null, catatan_dosen: null, dinilai_pada: null },
    { id_pengumpulan: 5, id_materi: 3, id_mahasiswa: 2, status: 'dikumpulkan', catatan_mahasiswa: '', waktu_pengumpulan: waktu(4, 22, 0), nilai: null, catatan_dosen: null, dinilai_pada: null },
    { id_pengumpulan: 6, id_materi: 3, id_mahasiswa: 4, status: 'draft', catatan_mahasiswa: 'Draft awal.', waktu_pengumpulan: null, nilai: null, catatan_dosen: null, dinilai_pada: null },
    { id_pengumpulan: 7, id_materi: 8, id_mahasiswa: 1, status: 'dikumpulkan', catatan_mahasiswa: 'Landing page toko buku.', waktu_pengumpulan: waktu(-18, 14, 0), nilai: null, catatan_dosen: null, dinilai_pada: null },
    { id_pengumpulan: 8, id_materi: 8, id_mahasiswa: 2, status: 'dikumpulkan', catatan_mahasiswa: 'Terlambat maaf pak.', waktu_pengumpulan: waktu(-19, 10, 0), nilai: 70, catatan_dosen: 'Kurangi keterlambatan.', dinilai_pada: waktu(-18, 8, 0) },
    { id_pengumpulan: 9, id_materi: 8, id_mahasiswa: 6, status: 'dikumpulkan', catatan_mahasiswa: '', waktu_pengumpulan: waktu(-21, 9, 0), nilai: null, catatan_dosen: null, dinilai_pada: null },
    { id_pengumpulan: 10, id_materi: 9, id_mahasiswa: 1, status: 'draft', catatan_mahasiswa: 'Baru mulai.', waktu_pengumpulan: null, nilai: null, catatan_dosen: null, dinilai_pada: null },
    { id_pengumpulan: 11, id_materi: 10, id_mahasiswa: 1, status: 'dikumpulkan', catatan_mahasiswa: 'Analisis sudah saya lampirkan.', waktu_pengumpulan: waktu(-5, 10, 0), nilai: null, catatan_dosen: null, dinilai_pada: null },
  ],
  pengumpulan_file: [
    { id_file: 1, id_pengumpulan: 1, nama_file: 'normalisasi-ahmad.pdf' },
    { id_file: 2, id_pengumpulan: 1, nama_file: 'normalisasi-ahmad-2.pdf' },
    { id_file: 3, id_pengumpulan: 2, nama_file: 'tugas2-siti.pdf' },
    { id_file: 4, id_pengumpulan: 4, nama_file: 'erd-ahmad.pdf' },
    { id_file: 5, id_pengumpulan: 4, nama_file: 'erd-ahmad.png' },
    { id_file: 6, id_pengumpulan: 5, nama_file: 'erd-siti.pdf' },
    { id_file: 7, id_pengumpulan: 7, nama_file: 'landing-ahmad.zip' },
    { id_file: 8, id_pengumpulan: 8, nama_file: 'landing-siti.zip' },
    { id_file: 9, id_pengumpulan: 9, nama_file: 'landing-fajar.zip' },
    { id_file: 10, id_pengumpulan: 10, nama_file: 'sql-lanjutan-draft.pdf' },
    { id_file: 11, id_pengumpulan: 11, nama_file: 'studi-kasus-ahmad.pdf' },
  ],
  komentar_pribadi: [
    { id_komentar: 1, id_pengumpulan: 1, id_user: 6, isi_komentar: 'Pak, untuk bagian 3NF apakah sudah benar?', created_at: waktu(-12, 20, 10) },
    { id_komentar: 2, id_pengumpulan: 1, id_user: 1, isi_komentar: 'Sudah benar, pertahankan.', created_at: waktu(-11, 8, 0) },
    { id_komentar: 3, id_pengumpulan: 4, id_user: 1, isi_komentar: 'Relasi di ERD sudah sesuai, lanjutkan.', created_at: waktu(-1, 12, 0) },
    { id_komentar: 4, id_pengumpulan: 11, id_user: 6, isi_komentar: 'Pak, analisisnya sudah saya ubah.', created_at: waktu(-5, 10, 30) },
    { id_komentar: 5, id_pengumpulan: 2, id_user: 1, isi_komentar: 'Tolong perbaiki penamaan atribut ya.', created_at: waktu(-9, 9, 0) },
  ],
  forum_pesan: [
    { id_pesan: 1, id_kelas: 1, id_user: 1, isi_pesan: 'Selamat datang di kelas Basis Data A. Silakan perkenalkan diri.', created_at: waktu(-138, 8, 0) },
    { id_pesan: 2, id_kelas: 1, id_user: 2, isi_pesan: 'Baik Pak, terima kasih.', created_at: waktu(-138, 8, 15) },
    { id_pesan: 3, id_kelas: 1, id_user: 3, isi_pesan: 'Siap Pak.', created_at: waktu(-138, 8, 20) },
    { id_pesan: 4, id_kelas: 1, id_user: 1, isi_pesan: 'Untuk tugas 2, perhatikan contoh normalisasi di materi.', created_at: waktu(-100, 9, 0) },
    { id_pesan: 5, id_kelas: 1, id_user: 6, isi_pesan: 'Baik Pak, saya siap mengerjakan tugasnya.', created_at: waktu(-99, 9, 10) },
    { id_pesan: 6, id_kelas: 2, id_user: 1, isi_pesan: 'Selamat datang di kelas Basis Data B.', created_at: waktu(-138, 10, 0) },
    { id_pesan: 7, id_kelas: 3, id_user: 1, isi_pesan: 'Kelas Pemrograman Web dimulai minggu ini.', created_at: waktu(-299, 8, 0) },
    { id_pesan: 8, id_kelas: 3, id_user: 6, isi_pesan: 'Baik Pak.', created_at: waktu(-299, 8, 30) },
  ],
};

const currentDosen = { id_dosen: 1, id_user: 1, nama: 'Dr. Budi Santoso, M.Kom.', role: 'dosen' };
const currentMahasiswa = { id_mahasiswa: 1, id_user: 6, nama: 'Ahmad Fauzi', role: 'mahasiswa' };

function userById(id_user) {
  return db.users.find((u) => u.id_user === Number(id_user));
}
function mahasiswaById(id_mahasiswa) {
  return db.mahasiswa.find((m) => m.id_mahasiswa === Number(id_mahasiswa));
}
function mahasiswaDetail(id_mahasiswa) {
  const m = mahasiswaById(id_mahasiswa);
  if (!m) return null;
  const u = userById(m.id_user);
  return { ...m, nama: u?.nama || '-', email: u?.email || '' };
}
function kelasWithCount(k) {
  const jumlah_anggota = db.kelas_anggota.filter((a) => a.id_kelas === k.id_kelas).length;
  return { ...k, jumlah_anggota };
}
function roleUser(id_user) {
  if (db.dosen.some((d) => d.id_user === Number(id_user))) return 'Dosen';
  return 'Mahasiswa';
}
function dosenPengampu(kelas) {
  const d = db.dosen.find((x) => x.id_dosen === kelas.id_dosen);
  const u = d ? userById(d.id_user) : null;
  return {
    id_dosen: d?.id_dosen ?? null,
    id_user: d?.id_user ?? null,
    nip: d?.nip ?? '-',
    nidn: d?.nidn ?? '-',
    nama: u?.nama ?? '-',
    email: u?.email ?? '',
  };
}
function tugasBelumDikumpulkan(id_kelas) {
  return db.materi
    .filter((m) => m.id_kelas === Number(id_kelas) && m.tipe === 'tugas')
    .filter((m) => !db.pengumpulan.some(
      (p) => p.id_materi === m.id_materi &&
        p.id_mahasiswa === currentMahasiswa.id_mahasiswa &&
        p.status === 'dikumpulkan',
    )).length;
}
function kelasMahasiswaView(k) {
  return {
    ...kelasWithCount(k),
    dosen: dosenPengampu(k),
    jumlah_tugas_belum_dikumpulkan: tugasBelumDikumpulkan(k.id_kelas),
  };
}
function anggotaSaya(id_kelas) {
  return db.kelas_anggota.some(
    (a) => a.id_kelas === Number(id_kelas) && a.id_mahasiswa === currentMahasiswa.id_mahasiswa,
  );
}
function assertAnggota(id_kelas) {
  if (!db.kelas.some((k) => k.id_kelas === Number(id_kelas)) || !anggotaSaya(id_kelas)) {
    throw new Error('Kelas tidak ditemukan atau Anda tidak terdaftar');
  }
}
function materiById(id_materi) {
  const m = db.materi.find((x) => x.id_materi === Number(id_materi));
  if (!m) throw new Error('Materi tidak ditemukan.');
  return m;
}
function pengumpulanSaya(id_materi) {
  return db.pengumpulan.find(
    (p) => p.id_materi === Number(id_materi) && p.id_mahasiswa === currentMahasiswa.id_mahasiswa,
  );
}
function lampiranPengumpulan(id_pengumpulan) {
  return db.pengumpulan_file.filter((f) => f.id_pengumpulan === Number(id_pengumpulan));
}
function komentarDenganUser(id_pengumpulan) {
  return db.komentar_pribadi
    .filter((k) => k.id_pengumpulan === Number(id_pengumpulan))
    .map((k) => ({ ...k, nama: userById(k.id_user)?.nama || '-', role: roleUser(k.id_user) }))
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}

export const mockDb = {
  async getCurrentDosen() { await delay(); return clone(currentDosen); },
  async getCurrentMahasiswa() { await delay(); return clone(currentMahasiswa); },

  async getAkunLogin(role, email) {
    await delay();
    const emailNormal = String(email || '').trim().toLowerCase();
    const user = db.users.find((u) => u.email === emailNormal && u.role === role);
    if (!user) throw new Error('Email tidak sesuai dengan peran yang dipilih.');
    if (role === 'dosen') {
      const d = db.dosen.find((x) => x.id_user === user.id_user);
      if (!d) throw new Error('Data dosen tidak ditemukan.');
      return clone({ ...currentDosen, email: user.email, nip: d.nip });
    }
    const m = db.mahasiswa.find((x) => x.id_user === user.id_user);
    if (!m) throw new Error('Data mahasiswa tidak ditemukan.');
    return clone({ ...currentMahasiswa, email: user.email, nim: m.nim });
  },

  async getKelasDosen() {
    await delay();
    return clone(db.kelas.filter((k) => k.id_dosen === currentDosen.id_dosen).map(kelasWithCount));
  },

  async buatKelas(payload) {
    await delay();
    const exists = db.kelas.some((k) => k.kode_kelas.toLowerCase() === payload.kode_kelas.toLowerCase());
    if (exists) throw new Error('Kode kelas sudah digunakan.');
    const row = {
      id_kelas: nextId(),
      id_dosen: currentDosen.id_dosen,
      nama_kelas: payload.nama_kelas,
      kode_kelas: payload.kode_kelas.toUpperCase(),
      semester: payload.semester,
      tahun_ajaran: payload.tahun_ajaran,
      created_at: new Date().toISOString(),
    };
    db.kelas.push(row);
    return clone(kelasWithCount(row));
  },

  async hapusKelas(id_kelas) {
    await delay();
    const id = Number(id_kelas);
    const materiIds = db.materi.filter((m) => m.id_kelas === id).map((m) => m.id_materi);
    const pengumpulanIds = db.pengumpulan.filter((p) => materiIds.includes(p.id_materi)).map((p) => p.id_pengumpulan);
    db.komentar_pribadi = db.komentar_pribadi.filter((k) => !pengumpulanIds.includes(k.id_pengumpulan));
    db.pengumpulan_file = db.pengumpulan_file.filter((f) => !pengumpulanIds.includes(f.id_pengumpulan));
    db.pengumpulan = db.pengumpulan.filter((p) => !materiIds.includes(p.id_materi));
    db.materi_file = db.materi_file.filter((f) => !materiIds.includes(f.id_materi));
    db.materi = db.materi.filter((m) => m.id_kelas !== id);
    db.forum_pesan = db.forum_pesan.filter((p) => p.id_kelas !== id);
    db.kelas_anggota = db.kelas_anggota.filter((a) => a.id_kelas !== id);
    db.kelas = db.kelas.filter((k) => k.id_kelas !== id);
    return { ok: true };
  },

  async getDetailKelas(id_kelas) {
    await delay();
    const k = db.kelas.find((x) => x.id_kelas === Number(id_kelas));
    if (!k) throw new Error('Kelas tidak ditemukan.');
    return clone(kelasWithCount(k));
  },

  async getAnggotaKelas(id_kelas) {
    await delay();
    return clone(
      db.kelas_anggota
        .filter((a) => a.id_kelas === Number(id_kelas))
        .map((a) => ({ ...a, ...mahasiswaDetail(a.id_mahasiswa) }))
        .sort((a, b) => a.nama.localeCompare(b.nama, 'id')),
    );
  },

  async keluarkanMahasiswa(id_kelas, id_mahasiswa) {
    await delay();
    db.kelas_anggota = db.kelas_anggota.filter(
      (a) => !(a.id_kelas === Number(id_kelas) && a.id_mahasiswa === Number(id_mahasiswa)),
    );
    return { ok: true };
  },

  async getMateriKelas(id_kelas, tipe) {
    await delay();
    return clone(
      db.materi
        .filter((m) => m.id_kelas === Number(id_kelas) && (!tipe || m.tipe === tipe))
        .map((m) => ({
          ...m,
          jumlah_lampiran: db.materi_file.filter((f) => f.id_materi === m.id_materi).length,
          lampiran: db.materi_file.filter((f) => f.id_materi === m.id_materi),
        }))
        .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at)),
    );
  },

  async getMateri(id_materi) {
    await delay();
    const m = db.materi.find((x) => x.id_materi === Number(id_materi));
    if (!m) throw new Error('Materi tidak ditemukan.');
    return clone({ ...m, lampiran: db.materi_file.filter((f) => f.id_materi === m.id_materi) });
  },

  async simpanMateri(id_kelas, payload) {
    await delay();
    const now = new Date().toISOString();
    let row;
    if (payload.id_materi) {
      const idx = db.materi.findIndex((m) => m.id_materi === Number(payload.id_materi));
      if (idx < 0) throw new Error('Materi tidak ditemukan.');
      row = {
        ...db.materi[idx],
        judul: payload.judul,
        deskripsi: payload.deskripsi || '',
        deadline: payload.tipe === 'tugas' ? payload.deadline : null,
        bobot_nilai: payload.tipe === 'tugas' && payload.bobot_nilai !== '' && payload.bobot_nilai != null ? Number(payload.bobot_nilai) : null,
        updated_at: now,
      };
      db.materi[idx] = row;
      db.materi_file = db.materi_file.filter((f) => f.id_materi !== row.id_materi);
    } else {
      row = {
        id_materi: nextId(),
        id_kelas: Number(id_kelas),
        tipe: payload.tipe,
        judul: payload.judul,
        deskripsi: payload.deskripsi || '',
        deadline: payload.tipe === 'tugas' ? payload.deadline : null,
        bobot_nilai: payload.tipe === 'tugas' && payload.bobot_nilai !== '' && payload.bobot_nilai != null ? Number(payload.bobot_nilai) : null,
        created_at: now,
        updated_at: now,
      };
      db.materi.push(row);
    }
    const lampiran = (payload.lampiran || []).map((f) => ({ id_file: nextId(), id_materi: row.id_materi, nama_file: f.nama_file }));
    db.materi_file.push(...lampiran);
    return clone({ ...row, lampiran });
  },

  async hapusMateri(id_materi) {
    await delay();
    const id = Number(id_materi);
    const pengumpulanIds = db.pengumpulan.filter((p) => p.id_materi === id).map((p) => p.id_pengumpulan);
    db.komentar_pribadi = db.komentar_pribadi.filter((k) => !pengumpulanIds.includes(k.id_pengumpulan));
    db.pengumpulan_file = db.pengumpulan_file.filter((f) => !pengumpulanIds.includes(f.id_pengumpulan));
    db.pengumpulan = db.pengumpulan.filter((p) => p.id_materi !== id);
    db.materi_file = db.materi_file.filter((f) => f.id_materi !== id);
    db.materi = db.materi.filter((m) => m.id_materi !== id);
    return { ok: true };
  },

  async getTugasKelas(id_kelas) {
    await delay();
    const anggotaIds = db.kelas_anggota.filter((a) => a.id_kelas === Number(id_kelas)).map((a) => a.id_mahasiswa);
    return clone(
      db.materi
        .filter((m) => m.id_kelas === Number(id_kelas) && m.tipe === 'tugas')
        .map((m) => {
          const subs = db.pengumpulan.filter((p) => p.id_materi === m.id_materi && p.status === 'dikumpulkan');
          const belumDinilai = subs.filter((p) => p.nilai == null).length;
          return { ...m, jumlah_mengumpulkan: subs.length, jumlah_anggota: anggotaIds.length, jumlah_belum_dinilai: belumDinilai };
        })
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    );
  },

  async getPengumpulanTugas(id_kelas, id_materi) {
    await delay();
    const materi = db.materi.find((m) => m.id_materi === Number(id_materi));
    if (!materi) throw new Error('Tugas tidak ditemukan.');
    const anggota = db.kelas_anggota.filter((a) => a.id_kelas === Number(id_kelas)).map((a) => mahasiswaDetail(a.id_mahasiswa));
    const subs = db.pengumpulan.filter((p) => p.id_materi === Number(id_materi));
    const sudah = subs
      .filter((p) => p.status === 'dikumpulkan')
      .map((p) => {
        const mhs = mahasiswaDetail(p.id_mahasiswa) || { id_mahasiswa: p.id_mahasiswa, nama: 'Mahasiswa (dikeluarkan)', nim: '-', angkatan: '-' };
        const isAnggota = anggota.some((a) => a.id_mahasiswa === p.id_mahasiswa);
        return { ...p, ...mhs, masih_anggota: isAnggota };
      })
      .sort((a, b) => new Date(b.waktu_pengumpulan) - new Date(a.waktu_pengumpulan));

    const sudahIds = new Set(subs.filter((p) => p.status === 'dikumpulkan').map((p) => p.id_mahasiswa));
    const draftByMhs = new Map(subs.filter((p) => p.status === 'draft').map((p) => [p.id_mahasiswa, p]));
    const belum = anggota
      .filter((a) => !sudahIds.has(a.id_mahasiswa))
      .map((a) => ({ ...a, status_pengumpulan: draftByMhs.has(a.id_mahasiswa) ? 'draft' : 'belum' }))
      .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));

    return clone({ materi, sudah, belum, jumlah_anggota: anggota.length });
  },

  async getDetailPengumpulan(id_materi, id_mahasiswa) {
    await delay();
    const materi = db.materi.find((m) => m.id_materi === Number(id_materi));
    if (!materi) throw new Error('Tugas tidak ditemukan.');
    const mhs = mahasiswaDetail(id_mahasiswa);
    if (!mhs) throw new Error('Mahasiswa tidak ditemukan.');
    const p = db.pengumpulan.find((x) => x.id_materi === Number(id_materi) && x.id_mahasiswa === Number(id_mahasiswa));
    const lampiran = p ? lampiranPengumpulan(p.id_pengumpulan) : [];
    const pengumpulan = p ? { ...p, lampiran } : null;
    return clone({
      id_pengumpulan: p?.id_pengumpulan ?? null,
      id_materi: materi.id_materi,
      ...mhs,
      status: p?.status ?? null,
      waktu_pengumpulan: p?.waktu_pengumpulan ?? null,
      catatan_mahasiswa: p?.catatan_mahasiswa ?? null,
      nilai: p?.nilai ?? null,
      catatan_dosen: p?.catatan_dosen ?? null,
      dinilai_pada: p?.dinilai_pada ?? null,
      pengumpulan,
      materi,
      lampiran,
    });
  },

  async simpanPenilaian(id_pengumpulan, payload) {
    await delay();
    const idx = db.pengumpulan.findIndex((p) => p.id_pengumpulan === Number(id_pengumpulan));
    if (idx < 0) throw new Error('Pengumpulan tidak ditemukan.');
    db.pengumpulan[idx] = {
      ...db.pengumpulan[idx],
      nilai: payload.nilai === '' || payload.nilai == null ? null : Number(payload.nilai),
      catatan_dosen: payload.catatan_dosen || '',
      dinilai_pada: new Date().toISOString(),
    };
    return clone(db.pengumpulan[idx]);
  },

  async getKomentarPribadi(id_materi, id_mahasiswa) {
    await delay();
    const p = db.pengumpulan.find((x) => x.id_materi === Number(id_materi) && x.id_mahasiswa === Number(id_mahasiswa));
    if (!p) return [];
    return clone(komentarDenganUser(p.id_pengumpulan));
  },

  async kirimKomentarPribadi(id_materi, id_mahasiswa, isi_komentar) {
    await delay();
    let p = db.pengumpulan.find((x) => x.id_materi === Number(id_materi) && x.id_mahasiswa === Number(id_mahasiswa));
    if (!p) {
      p = {
        id_pengumpulan: nextId(),
        id_materi: Number(id_materi),
        id_mahasiswa: Number(id_mahasiswa),
        status: 'draft',
        catatan_mahasiswa: '',
        waktu_pengumpulan: null,
        nilai: null,
        catatan_dosen: null,
        dinilai_pada: null,
      };
      db.pengumpulan.push(p);
    }
    const row = {
      id_komentar: nextId(),
      id_pengumpulan: p.id_pengumpulan,
      id_user: currentDosen.id_user,
      isi_komentar,
      created_at: new Date().toISOString(),
    };
    db.komentar_pribadi.push(row);
    const u = userById(row.id_user);
    return clone({ ...row, nama: u?.nama || '-', role: 'Dosen' });
  },

  async getPesanForum(id_kelas) {
    await delay();
    return clone(
      db.forum_pesan
        .filter((p) => p.id_kelas === Number(id_kelas))
        .map((p) => ({ ...p, nama: userById(p.id_user)?.nama || '-', role: roleUser(p.id_user) }))
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    );
  },

  async kirimPesanForum(id_kelas, isi_pesan) {
    await delay();
    const row = {
      id_pesan: nextId(),
      id_kelas: Number(id_kelas),
      id_user: currentDosen.id_user,
      isi_pesan,
      created_at: new Date().toISOString(),
    };
    db.forum_pesan.push(row);
    const u = userById(row.id_user);
    return clone({ ...row, nama: u?.nama || '-', role: 'Dosen' });
  },

  // === Sisi mahasiswa: memakai koleksi dan field yang sama dengan sisi dosen ===

  async getKelasMahasiswa() {
    await delay();
    const ids = db.kelas_anggota
      .filter((a) => a.id_mahasiswa === currentMahasiswa.id_mahasiswa)
      .map((a) => a.id_kelas);
    return clone(db.kelas.filter((k) => ids.includes(k.id_kelas)).map(kelasMahasiswaView));
  },

  async gabungKelas(kodeKelas) {
    await delay();
    const kode = String(kodeKelas || '').trim().toUpperCase();
    const kelas = db.kelas.find((k) => k.kode_kelas.toUpperCase() === kode);
    if (!kelas) throw new Error('Kode kelas tidak ditemukan');
    if (anggotaSaya(kelas.id_kelas)) throw new Error('Anda sudah bergabung di kelas ini');
    db.kelas_anggota.push({
      id_kelas: kelas.id_kelas,
      id_mahasiswa: currentMahasiswa.id_mahasiswa,
      joined_at: new Date().toISOString(),
    });
    return clone(kelasMahasiswaView(kelas));
  },

  async getDetailKelasMahasiswa(id_kelas) {
    await delay();
    assertAnggota(id_kelas);
    const k = db.kelas.find((x) => x.id_kelas === Number(id_kelas));
    return clone(kelasMahasiswaView(k));
  },

  async getAnggotaKelasMahasiswa(id_kelas) {
    await delay();
    assertAnggota(id_kelas);
    const dosen = db.dosen
      .filter((d) => d.id_dosen === db.kelas.find((k) => k.id_kelas === Number(id_kelas)).id_dosen)
      .map((d) => {
        const u = userById(d.id_user);
        return { id_dosen: d.id_dosen, id_user: d.id_user, nip: d.nip, nama: u?.nama || '-', email: u?.email || '' };
      });
    const mahasiswa = db.kelas_anggota
      .filter((a) => a.id_kelas === Number(id_kelas))
      .map((a) => ({ ...a, ...mahasiswaDetail(a.id_mahasiswa) }))
      .sort((a, b) => a.nama.localeCompare(b.nama, 'id'));
    return clone({ dosen, mahasiswa, jumlah_anggota: dosen.length + mahasiswa.length });
  },

  async getDaftarMateriMahasiswa(id_kelas) {
    await delay();
    assertAnggota(id_kelas);
    return clone(
      db.materi
        .filter((m) => m.id_kelas === Number(id_kelas))
        .map((m) => {
          const p = pengumpulanSaya(m.id_materi);
          return {
            ...m,
            lampiran: db.materi_file.filter((f) => f.id_materi === m.id_materi),
            jumlah_lampiran: db.materi_file.filter((f) => f.id_materi === m.id_materi).length,
            pengumpulan_saya: p ? { ...p, lampiran: lampiranPengumpulan(p.id_pengumpulan) } : null,
          };
        }),
    );
  },

  async getMateriMahasiswa(id_materi) {
    await delay();
    const m = materiById(id_materi);
    assertAnggota(m.id_kelas);
    return clone({
      ...m,
      lampiran: db.materi_file.filter((f) => f.id_materi === m.id_materi),
      dosen: dosenPengampu(db.kelas.find((k) => k.id_kelas === m.id_kelas)),
    });
  },

  async getPengumpulanSayaMahasiswa(id_materi) {
    await delay();
    const m = materiById(id_materi);
    assertAnggota(m.id_kelas);
    if (m.tipe !== 'tugas') throw new Error('Materi bukan tugas.');
    const p = pengumpulanSaya(m.id_materi);
    if (!p) return null;
    return clone({ ...p, lampiran: lampiranPengumpulan(p.id_pengumpulan) });
  },

  async kumpulkanTugasMahasiswa(id_materi, payload) {
    await delay();
    const m = materiById(id_materi);
    assertAnggota(m.id_kelas);
    if (m.tipe !== 'tugas') throw new Error('Materi bukan tugas.');
    const berkas = payload.berkas || [];
    if (berkas.length === 0) throw new Error('Minimal satu berkas harus dilampirkan.');
    let p = pengumpulanSaya(m.id_materi);
    if (p?.nilai != null) throw new Error('Tugas sudah dinilai dan tidak dapat diubah.');
    if (p?.status === 'dikumpulkan') throw new Error('Tugas sudah dikumpulkan.');

    const catatan_mahasiswa = payload.catatan_mahasiswa || '';
    if (p) {
      p = { ...p, status: 'dikumpulkan', catatan_mahasiswa, waktu_pengumpulan: new Date().toISOString() };
      db.pengumpulan = db.pengumpulan.map((x) => (x.id_pengumpulan === p.id_pengumpulan ? p : x));
      db.pengumpulan_file = db.pengumpulan_file.filter((f) => f.id_pengumpulan !== p.id_pengumpulan);
    } else {
      p = {
        id_pengumpulan: nextId(),
        id_materi: m.id_materi,
        id_mahasiswa: currentMahasiswa.id_mahasiswa,
        status: 'dikumpulkan',
        catatan_mahasiswa,
        waktu_pengumpulan: new Date().toISOString(),
        nilai: null,
        catatan_dosen: null,
        dinilai_pada: null,
      };
      db.pengumpulan.push(p);
    }
    const files = berkas.map((f) => ({ id_file: nextId(), id_pengumpulan: p.id_pengumpulan, nama_file: f.nama_file }));
    db.pengumpulan_file.push(...files);
    return clone({ ...p, lampiran: files });
  },

  async batalkanPengumpulanMahasiswa(id_materi) {
    await delay();
    const m = materiById(id_materi);
    assertAnggota(m.id_kelas);
    if (m.tipe !== 'tugas') throw new Error('Materi bukan tugas.');
    const p = pengumpulanSaya(m.id_materi);
    if (!p || p.status !== 'dikumpulkan') throw new Error('Tugas belum dikumpulkan.');
    if (p.nilai != null) throw new Error('Tugas sudah dinilai dan tidak dapat dibatalkan.');
    if (new Date() > new Date(m.deadline)) {
      throw new Error('Batas waktu sudah lewat, pengumpulan tidak dapat dibatalkan.');
    }
    const updated = { ...p, status: 'draft', waktu_pengumpulan: null };
    db.pengumpulan = db.pengumpulan.map((x) => (x.id_pengumpulan === p.id_pengumpulan ? updated : x));
    return clone({ ...updated, lampiran: lampiranPengumpulan(p.id_pengumpulan) });
  },

  async getKomentarPribadiMahasiswa(id_materi) {
    await delay();
    const m = materiById(id_materi);
    assertAnggota(m.id_kelas);
    if (m.tipe !== 'tugas') throw new Error('Komentar hanya tersedia pada tugas.');
    const p = pengumpulanSaya(m.id_materi);
    if (!p) return [];
    return clone(komentarDenganUser(p.id_pengumpulan));
  },

  async kirimKomentarPribadiMahasiswa(id_materi, isi_komentar) {
    await delay();
    const m = materiById(id_materi);
    assertAnggota(m.id_kelas);
    if (m.tipe !== 'tugas') throw new Error('Komentar hanya tersedia pada tugas.');
    let p = pengumpulanSaya(m.id_materi);
    if (!p) {
      p = {
        id_pengumpulan: nextId(),
        id_materi: m.id_materi,
        id_mahasiswa: currentMahasiswa.id_mahasiswa,
        status: 'draft',
        catatan_mahasiswa: '',
        waktu_pengumpulan: null,
        nilai: null,
        catatan_dosen: null,
        dinilai_pada: null,
      };
      db.pengumpulan.push(p);
    }
    const row = {
      id_komentar: nextId(),
      id_pengumpulan: p.id_pengumpulan,
      id_user: currentMahasiswa.id_user,
      isi_komentar,
      created_at: new Date().toISOString(),
    };
    db.komentar_pribadi.push(row);
    const u = userById(row.id_user);
    return clone({ ...row, nama: u?.nama || '-', role: 'Mahasiswa' });
  },

  async getPesanForumMahasiswa(id_kelas) {
    await delay();
    assertAnggota(id_kelas);
    return clone(
      db.forum_pesan
        .filter((p) => p.id_kelas === Number(id_kelas))
        .map((p) => ({ ...p, nama: userById(p.id_user)?.nama || '-', role: roleUser(p.id_user) }))
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at)),
    );
  },

  async kirimPesanForumMahasiswa(id_kelas, isi_pesan) {
    await delay();
    assertAnggota(id_kelas);
    const row = {
      id_pesan: nextId(),
      id_kelas: Number(id_kelas),
      id_user: currentMahasiswa.id_user,
      isi_pesan,
      created_at: new Date().toISOString(),
    };
    db.forum_pesan.push(row);
    const u = userById(row.id_user);
    return clone({ ...row, nama: u?.nama || '-', role: 'Mahasiswa' });
  },
};
