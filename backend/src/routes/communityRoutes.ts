import { Router } from 'express';
import { authenticateUser } from '../middleware/auth.js';
import {
  getCommunities,
  getCommunity,
  joinCommunity,
  leaveCommunity,
  getMyCommunities,
} from '../controllers/communityController.js';

const router = Router();

router.use(authenticateUser);

router.get('/', getCommunities);
router.get('/my', getMyCommunities);
router.get('/:id', getCommunity);
router.post('/:id/join', joinCommunity);
router.post('/:id/leave', leaveCommunity);

export default router;

