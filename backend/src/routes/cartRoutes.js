import { Router } from 'express';
import { getCart, addToCart, updateQuantity, removeFromCart } from '../controllers/cartController.js';
import { auth } from '../middleware/auth.js';

const router = Router();

router.use(auth);

router.get('/', getCart);
router.post('/add', addToCart);
router.put('/item/:id', updateQuantity);
router.delete('/item/:id', removeFromCart);

export default router;