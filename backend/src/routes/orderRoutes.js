import { Router } from 'express';
import {checkout, getMyOrders, cancel, getAllAdminOrders, updateAdminOrderStatus } from '../controllers/orderController.js';
import { auth } from '../middleware/auth.js';
import { verifyAdmin } from '../middleware/verifyAdmin.js';

const router = Router();

router.post('/checkout', auth, checkout);
router.get('/my-orders', auth, getMyOrders);
router.put('/:id/cancel', auth, cancel);

router.get('/admin/all', auth, verifyAdmin, getAllAdminOrders);
router.put('/admin/:id/status', auth, verifyAdmin, updateAdminOrderStatus);

export default router;