import { Router } from 'express';
import { authenticateUser } from '../middleware/auth.js';
import {
  getChatRooms,
  getChatRoom,
  getMessages,
  createMessage,
} from '../controllers/chatController.js';

const router = Router();

router.use(authenticateUser);

router.get('/rooms', getChatRooms);
router.get('/rooms/:id', getChatRoom);
router.get('/rooms/:id/messages', getMessages);
router.post('/messages', createMessage);

export default router;

