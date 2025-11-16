import { Router } from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { getCurrentUser, updateProfile, getUserById } from '../controllers/userController.js';

const router = Router();

router.use(authenticateUser); // All routes require authentication

router.get('/me', getCurrentUser);
router.put('/me', updateProfile);
router.get('/:id', getUserById);

export default router;

