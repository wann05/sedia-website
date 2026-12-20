import { Router } from 'express';
import upload from '../config/upload.js';
import * as kelasController from '../controllers/kelasController.js';
import * as komentarController from '../controllers/komentarController.js';
import * as materiController from '../controllers/materiController.js';
import * as pengumpulanController from '../controllers/pengumpulanController.js';
import { requireRole, verifyToken } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken, requireRole('dosen'));

router.get('/kelas', kelasController.daftarKelas);
router.post('/kelas', kelasController.buatKelas);
router.get('/kelas/:idKelas', kelasController.detailKelas);
router.delete('/kelas/:idKelas', kelasController.hapusKelas);
router.get('/kelas/:idKelas/anggota', kelasController.anggotaKelas);
router.delete('/kelas/:idKelas/anggota/:idMahasiswa', kelasController.keluarkanMahasiswa);

router.get('/kelas/:idKelas/materi', materiController.daftarMateriKelas);
router.post('/kelas/:idKelas/materi', upload.array('lampiran', 5), materiController.buatMateri);
router.get('/materi/:idMateri', materiController.detailMateri);
router.put('/materi/:idMateri', upload.array('lampiran', 5), materiController.ubahMateri);
router.delete('/materi/:idMateri', materiController.hapusMateri);

router.get('/kelas/:idKelas/tugas', pengumpulanController.daftarTugasKelas);
router.get('/materi/:idMateri/pengumpulan', pengumpulanController.daftarPengumpulanTugas);
router.get('/materi/:idMateri/pengumpulan/:idMahasiswa', pengumpulanController.detailPengumpulanDosen);
router.put('/pengumpulan/:idPengumpulan/nilai', pengumpulanController.simpanPenilaian);
router.get('/pengumpulan/:idPengumpulan/komentar', komentarController.daftarKomentarPengumpulanDosen);
router.post('/pengumpulan/:idPengumpulan/komentar', komentarController.kirimKomentarPengumpulanDosen);

export default router;
