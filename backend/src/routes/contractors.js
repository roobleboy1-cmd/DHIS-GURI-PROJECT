import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import {
  getAllContractors,
  getContractorById,
  updateContractorProfile,
  verifyContractor,
} from '../controllers/contractorController.js';

const router = Router();

router.get('/', getAllContractors);
router.get('/:id', getContractorById);
router.put('/profile', authenticate, authorize('contractor'), updateContractorProfile);
router.patch('/:id/verify', authenticate, authorize('admin'), verifyContractor);

export default router;
