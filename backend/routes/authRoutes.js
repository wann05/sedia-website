import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';
import loginLimiter from '../middleware/loginLimiter.js';

const router = Router();

router.post('/login', loginLimiter, authController.login);
router.get('/me', verifyToken, authController.me);

export default router;
