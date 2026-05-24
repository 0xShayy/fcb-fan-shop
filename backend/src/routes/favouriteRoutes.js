import { Router } from 'express';
import { getMyFavorites, handleToggleFavorite } from '../controllers/favouriteController.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.get('/', auth, getMyFavorites);
router.post('/toggle', auth, handleToggleFavorite);

export default router;
