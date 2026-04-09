import { Router } from 'express';
import { getAll, getById, create, update, remove } from '../controllers/categoryController.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/', getAll);
router.get('/:id', getById);
router.post('/', auth, create);
router.put('/:id', auth, update);
router.delete('/:id', auth, remove);

export default router;
