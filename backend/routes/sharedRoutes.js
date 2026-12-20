import { Router } from 'express';
import * as berkasController from '../controllers/berkasController.js';
import * as forumController from '../controllers/forumController.js';
import * as komentarController from '../controllers/komentarController.js';
import { verifyToken } from '../middleware/auth.js';

const router = Router();

router.get('/materi/:idMateri/komentar', verifyToken, komentarController.daftarKomentarMateri);
router.post('/materi/:idMateri/komentar', verifyToken, komentarController.kirimKomentarMateri);

router.get('/kelas/:idKelas/forum', verifyToken, forumController.daftarPesan);
router.post('/kelas/:idKelas/forum', verifyToken, forumController.kirimPesan);

router.get('/lampiran/materi/:idLampiran', verifyToken, berkasController.unduhLampiranMateri);
router.get('/lampiran/pengumpulan/:idLampiran', verifyToken, berkasController.unduhLampiranPengumpulan);

export default router;
