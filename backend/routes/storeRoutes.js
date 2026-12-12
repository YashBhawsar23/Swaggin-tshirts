import express from 'express';
import {
  getPublicStoreConfig,
  subscribeNewsletter,
} from '../controllers/storeController.js';
import { writeLimiter } from '../middleware/rateLimiters.js';

const router = express.Router();

router.get('/config', getPublicStoreConfig);
router.post('/newsletter', writeLimiter, subscribeNewsletter);

export default router;
