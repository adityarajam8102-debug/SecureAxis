import { Router } from 'express';
import {
  getLabs,
  getLabById,
  spawnLabInstance,
  submitLabFlag,
  runSqliSimulation,
  runXssSimulation,
  runJwtSimulation
} from '../controllers/labs.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.get('/labs', getLabs);
router.get('/labs/:id', getLabById);
router.post('/labs/:id/instance', authenticate, spawnLabInstance);
router.post('/labs/:id/submit', authenticate, submitLabFlag);

// Vulnerability simulators
router.post('/labs/simulate/sqli', authenticate, runSqliSimulation);
router.post('/labs/simulate/xss', authenticate, runXssSimulation);
router.post('/labs/simulate/jwt', authenticate, runJwtSimulation);

export default router;
