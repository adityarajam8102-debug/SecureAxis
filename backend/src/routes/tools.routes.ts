import { Router } from 'express';
import {
  runMockNmap,
  runMockWhois,
  runDnsLookup,
  findSubdomains,
  calculateCvss
} from '../controllers/tools.controller';
import { authenticate } from '../middlewares/auth.middleware';

const router = Router();

router.post('/tools/nmap', authenticate, runMockNmap);
router.post('/tools/whois', authenticate, runMockWhois);
router.post('/tools/dns-lookup', authenticate, runDnsLookup);
router.post('/tools/subdomain-scan', authenticate, findSubdomains);
router.post('/tools/cvss', authenticate, calculateCvss);

export default router;
