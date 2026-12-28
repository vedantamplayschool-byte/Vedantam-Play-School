import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { listFeeRegister, createFeeRegister, updateFeeRegister } from '../controllers/feeRegisterController.js';

const r = Router();
r.use(protect);
r.use(authorize('super_admin', 'admin', 'principal', 'office_staff'));
r.get('/', listFeeRegister);
r.post('/', createFeeRegister);
r.patch('/:id', updateFeeRegister);
export default r;
