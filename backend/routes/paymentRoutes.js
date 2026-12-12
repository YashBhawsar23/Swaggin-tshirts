import express from 'express';
import {
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  recordRazorpayFailure,
  handleRazorpayWebhook,
} from '../controllers/paymentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { paymentLimiter } from '../middleware/rateLimiters.js';

const router = express.Router();

router.get('/config', getPaymentConfig);
router.post('/razorpay/order', protect, paymentLimiter, createRazorpayOrder);
router.post('/razorpay/verify', protect, paymentLimiter, verifyRazorpayPayment);
router.post('/razorpay/failure', protect, paymentLimiter, recordRazorpayFailure);
router.post('/razorpay/webhook', handleRazorpayWebhook);

export default router;
