import { Router } from 'express';
import { getAll, create, update, deleteAddress, setDefault } from '../controllers/addressController.js';
import { auth } from '../middleware/auth.js';

const addressRouter = Router();

addressRouter.use(auth);

addressRouter.get('/', getAll);
addressRouter.post('/', create);
addressRouter.put('/:id', update);
addressRouter.delete('/:id', deleteAddress);
addressRouter.patch('/:id/default', setDefault);

export default addressRouter;
