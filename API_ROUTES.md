# Dokumentasi API Routes SEDIA

Dokumentasi berikut berisi seluruh endpoint REST API yang telah diimplementasikan pada backend aplikasi **SEDIA (Sistem Edukasi Digital dan Informasi Akademik)**, dikelompokkan berdasarkan modul fitur.

## 1. Umum dan Autentikasi

| No. | Endpoint | Method | Fungsi |
|---|---|---|---|
| 1 | `/api/health` | GET | Memeriksa status server dan koneksi database |
| 2 | `/api/auth/login` | POST | Melakukan autentikasi pengguna dengan email dan kata sandi untuk memperoleh token akses serta data profil |
| 3 | `/api/auth/me` | GET | Mengambil data profil pengguna yang sedang masuk berdasarkan token autentikasi |

## 2. Modul Dosen

Seluruh endpoint pada modul ini hanya dapat diakses oleh pengguna dengan peran **dosen** yang sudah terautentikasi.

| No. | Endpoint | Method | Fungsi |
|---|---|---|---|
| 4 | `/api/dosen/kelas` | GET | Mengambil daftar kelas yang diampu oleh dosen beserta jumlah anggotanya |
| 5 | `/api/dosen/kelas` | POST | Membuat kelas baru |
| 6 | `/api/dosen/kelas/:idKelas` | GET | Mengambil detail informasi sebuah kelas milik dosen |
| 7 | `/api/dosen/kelas/:idKelas` | DELETE | Menghapus kelas beserta seluruh data terkait dan berkas lampirannya |
| 8 | `/api/dosen/kelas/:idKelas/anggota` | GET | Mengambil daftar mahasiswa yang bergabung di dalam kelas |
| 9 | `/api/dosen/kelas/:idKelas/anggota/:idMahasiswa` | DELETE | Mengeluarkan mahasiswa dari keanggotaan kelas |
| 10 | `/api/dosen/kelas/:idKelas/materi` | GET | Mengambil daftar materi atau tugas dalam kelas (mendukung penyaringan tipe) |
| 11 | `/api/dosen/kelas/:idKelas/materi` | POST | Menambahkan materi atau tugas baru ke kelas beserta unggahan berkas lampiran |
| 12 | `/api/dosen/materi/:idMateri` | GET | Mengambil detail materi atau tugas beserta daftar berkas lampirannya |
| 13 | `/api/dosen/materi/:idMateri` | PUT | Memperbarui data materi atau tugas termasuk menambah maupun menghapus lampiran |
| 14 | `/api/dosen/materi/:idMateri` | DELETE | Menghapus materi atau tugas beserta berkas lampirannya |
| 15 | `/api/dosen/kelas/:idKelas/tugas` | GET | Mengambil daftar tugas dalam kelas beserta ringkasan jumlah pengumpulan dan penilaian |
| 16 | `/api/dosen/materi/:idMateri/pengumpulan` | GET | Mengambil daftar mahasiswa yang sudah dan belum mengumpulkan tugas tertentu |
| 17 | `/api/dosen/materi/:idMateri/pengumpulan/:idMahasiswa` | GET | Mengambil detail pengumpulan tugas, berkas, dan nilai milik seorang mahasiswa |
| 18 | `/api/dosen/pengumpulan/:idPengumpulan/nilai` | PUT | Menyimpan atau memperbarui nilai dan catatan dosen pada pengumpulan tugas mahasiswa |

## 3. Modul Mahasiswa

Seluruh endpoint pada modul ini hanya dapat diakses oleh pengguna dengan peran **mahasiswa** yang sudah terautentikasi.

| No. | Endpoint | Method | Fungsi |
|---|---|---|---|
| 19 | `/api/mahasiswa/kelas` | GET | Mengambil daftar kelas yang diikuti mahasiswa beserta informasi dosen dan jumlah tugas yang belum dikumpulkan |
| 20 | `/api/mahasiswa/kelas/gabung` | POST | Mendaftarkan mahasiswa ke dalam kelas menggunakan kode kelas |
| 21 | `/api/mahasiswa/kelas/:idKelas` | GET | Mengambil detail kelas yang diikuti oleh mahasiswa |
| 22 | `/api/mahasiswa/kelas/:idKelas/anggota` | GET | Mengambil daftar dosen pengampu dan mahasiswa anggota kelas |
| 23 | `/api/mahasiswa/kelas/:idKelas/materi` | GET | Mengambil daftar materi dan tugas dalam kelas beserta status pengumpulan mahasiswa yang bersangkutan |
| 24 | `/api/mahasiswa/materi/:idMateri` | GET | Mengambil detail materi atau tugas beserta lampiran dan informasi dosen |
| 25 | `/api/mahasiswa/materi/:idMateri/pengumpulan` | GET | Mengambil data pengumpulan tugas milik mahasiswa pada tugas tertentu |
| 26 | `/api/mahasiswa/materi/:idMateri/pengumpulan` | POST | Mengumpulkan tugas beserta catatan dan unggahan berkas tugas |
| 27 | `/api/mahasiswa/materi/:idMateri/pengumpulan/batalkan` | POST | Membatalkan pengumpulan tugas kembali menjadi draf apabila batas waktu belum terlewati dan belum dinilai |

## 4. Modul Bersama (Komentar Pribadi, Forum, dan Unduh Berkas)

Seluruh endpoint pada modul ini memerlukan autentikasi dan memeriksa hak akses pengguna (dosen pemilik kelas atau mahasiswa anggota kelas).

| No. | Endpoint | Method | Fungsi |
|---|---|---|---|
| 28 | `/api/materi/:idMateri/komentar` | GET | Mengambil riwayat komentar pribadi pada tugas tertentu antara dosen dan mahasiswa |
| 29 | `/api/materi/:idMateri/komentar` | POST | Mengirim pesan komentar pribadi baru pada tugas tertentu |
| 30 | `/api/kelas/:idKelas/forum` | GET | Mengambil daftar pesan pada forum diskusi kelas |
| 31 | `/api/kelas/:idKelas/forum` | POST | Mengirim pesan baru ke forum diskusi kelas |
| 32 | `/api/lampiran/materi/:idLampiran` | GET | Mengunduh berkas lampiran materi atau tugas |
| 33 | `/api/lampiran/pengumpulan/:idLampiran` | GET | Mengunduh berkas lampiran hasil pengumpulan tugas mahasiswa |
