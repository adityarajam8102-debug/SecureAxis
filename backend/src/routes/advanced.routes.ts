import { Router } from 'express';
import {
  runAiChat,
  getCtfChallenges,
  submitCtfFlag,
  runMockCheckout
} from '../controllers/advanced.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.post('/ai/chat', authenticate, runAiChat);
router.get('/ctf/challenges', authenticate, getCtfChallenges);
router.post('/ctf/submit', authenticate, submitCtfFlag);
router.post('/payments/checkout', authenticate, runMockCheckout);

export default router;
