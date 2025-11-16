import { Router } from 'express';
import { authenticateUser } from '../middleware/auth.js';
import {
  getEvents,
  getEvent,
  createEvent,
  joinEvent,
  leaveEvent,
} from '../controllers/eventController.js';

const router = Router();

router.use(authenticateUser);

router.get('/', getEvents);
router.post('/', createEvent);
router.get('/:id', getEvent);
router.post('/:id/join', joinEvent);
router.post('/:id/leave', leaveEvent);

export default router;

