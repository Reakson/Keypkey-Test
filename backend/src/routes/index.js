import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { issueCsrf, verifyCsrf } from '../middleware/csrf.js';
import { register, login, me, logout } from '../controllers/authcontroller.js';
import {
  listVault,
  addVault,
  updateVault,
  deleteVault,
  revealPassword
} from '../controllers/vaultcontroller.js';

const router = Router();

// CSRF token for client
router.get('/auth/csrf', issueCsrf);

// Auth
router.post('/auth/register', verifyCsrf, register);
router.post('/auth/login', verifyCsrf, login);
router.get('/auth/me', authRequired, me);
router.post('/auth/logout', authRequired, verifyCsrf, logout);

// Vault
router.get('/vault', authRequired, listVault);
router.post('/vault', authRequired, verifyCsrf, addVault);
router.put('/vault/:id', authRequired, verifyCsrf, updateVault);
router.delete('/vault/:id', authRequired, verifyCsrf, deleteVault);
router.get('/vault/:id/reveal', authRequired, revealPassword);

export default router;