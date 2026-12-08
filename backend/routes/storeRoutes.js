import express from 'express';
import {
  getPublicStoreConfig,
  subscribeNewsletter,
} from '../controllers/storeController.js';

const router = express.Router();

router.get('/config', getPublicStoreConfig);
router.post('/newsletter', subscribeNewsletter);

export default router;
