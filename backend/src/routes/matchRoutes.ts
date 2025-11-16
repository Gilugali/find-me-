import { Router } from 'express';
import { authenticateUser } from '../middleware/auth.js';
import { getMatches } from '../controllers/matchController.js';

const router = Router();

router.use(authenticateUser);

router.get('/', getMatches);

export default router;

