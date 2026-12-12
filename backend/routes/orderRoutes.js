import express from 'express';
import {
  addOrderItems,
  getMyOrders,
  getOrderById,
  cancelOrder,
  requestOrderReturn,
  updateOrderFulfilment,
  getOrders,
  getAdminMetrics,
} from '../controllers/orderController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import checkObjectId from '../middleware/checkObjectId.js';
import { orderLimiter } from '../middleware/rateLimiters.js';

const router = express.Router();

router
  .route('/')
  .post(protect, orderLimiter, addOrderItems)
  .get(protect, admin, getOrders);
router.route('/mine').get(protect, getMyOrders);
router.route('/admin/metrics').get(protect, admin, getAdminMetrics);

router.route('/:id').get(protect, checkObjectId, getOrderById);
router.route('/:id/cancel').put(protect, checkObjectId, cancelOrder);
router.route('/:id/return').put(protect, checkObjectId, requestOrderReturn);
router
  .route('/:id/fulfilment')
  .put(protect, admin, checkObjectId, updateOrderFulfilment);

export default router;
