import {Router} from 'express'
import {register, login, me} from '../controllers/authController.js'
import {auth} from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { registerValidation, loginValidation } from '../middleware/validationRules.js'

const router = Router();

router.post('/register', registerValidation, validate, register);
router.post('/login', loginValidation, validate, login);
router.get('/me', auth, me);

export default router;