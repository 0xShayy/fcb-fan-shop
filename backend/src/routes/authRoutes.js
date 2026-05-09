import {Router} from 'express'
import {register, verify, login, me, updateProfile, forgotPassword, resetPassword} from '../controllers/authController.js'
import {auth} from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { registerValidation, loginValidation, updateProfileValidation } from '../middleware/validationRules.js'

const router = Router();

router.post('/register', registerValidation, validate, register);
router.post('/verify-email', verify);
router.post('/login', loginValidation, validate, login);
router.get('/me', auth, me);
router.put('/me', auth, updateProfileValidation, validate, updateProfile);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);

export default router;