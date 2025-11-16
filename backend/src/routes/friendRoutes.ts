import { Router } from 'express';
import { authenticateUser } from '../middleware/auth.js';
import {
  sendFriendRequest,
  getFriendRequests,
  respondToFriendRequest,
  getFriends,
} from '../controllers/friendController.js';

const router = Router();

router.use(authenticateUser);

router.post('/request', sendFriendRequest);
router.get('/requests', getFriendRequests);
router.put('/requests/:id', respondToFriendRequest);
router.get('/', getFriends);

export default router;

