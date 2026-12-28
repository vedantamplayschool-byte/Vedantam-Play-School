import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { listFeeRegister } from '../controllers/feeRegisterController.js';

const r = Router();
r.use(protect);
r.get('/', authorize('super_admin', 'admin', 'principal', 'office_staff'), listFeeRegister);
export default r;
