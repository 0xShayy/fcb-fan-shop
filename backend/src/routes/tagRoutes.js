import { Router } from 'express';
import { getAll, create, remove } from '../controllers/tagController.js';
import { auth } from '../middleware/auth.js';
import { verifyAdmin } from '../middleware/verifyAdmin.js';

const router = Router();

router.get('/', getAll);
router.post('/', auth, verifyAdmin, create);
router.delete('/:id', auth, verifyAdmin, remove);

export default router;