import { Router } from 'express';
import upload from '../config/upload.js';
import * as pengumpulanController from '../controllers/pengumpulanController.js';
import { requireRole, verifyToken } from '../middleware/auth.js';

const router = Router();

router.use(verifyToken, requireRole('mahasiswa'));

router.get('/kelas', pengumpulanController.daftarKelasMahasiswa);
router.post('/kelas/gabung', pengumpulanController.gabungKelas);
router.get('/kelas/:idKelas', pengumpulanController.detailKelasMahasiswa);
router.get('/kelas/:idKelas/anggota', pengumpulanController.anggotaKelasMahasiswa);
router.get('/kelas/:idKelas/materi', pengumpulanController.daftarMateriMahasiswa);
router.get('/materi/:idMateri', pengumpulanController.detailMateriMahasiswa);
router.get('/materi/:idMateri/pengumpulan', pengumpulanController.pengumpulanSaya);
router.post('/materi/:idMateri/pengumpulan', upload.array('berkas', 5), pengumpulanController.kumpulkanTugas);
router.post('/materi/:idMateri/pengumpulan/batalkan', pengumpulanController.batalkanPengumpulan);

export default router;
