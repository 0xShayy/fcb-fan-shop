import { Router } from 'express';
import { getAll, getById, create, update, remove } from '../controllers/categoryController.js';
import { auth } from '../middleware/auth.js';
import { verifyAdmin } from '../middleware/verifyAdmin.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', auth, verifyAdmin, create);
router.put('/:id', auth, verifyAdmin, update);
router.delete('/:id', auth, verifyAdmin, remove);

export default router;
