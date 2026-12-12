import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
  getTopProducts,
} from '../controllers/productController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import checkObjectId from '../middleware/checkObjectId.js';
import { writeLimiter } from '../middleware/rateLimiters.js';

const router = express.Router();

async function attachOptionalUser(req, res, next) {
  const token = req.cookies?.jwt;
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET, {
        algorithms: ['HS256'],
      });
      req.user = await User.findById(decoded.userId).select('-password');
    } catch {
      req.user = null;
    }
  }
  next();
}

router
  .route('/')
  .get(attachOptionalUser, getProducts)
  .post(protect, admin, createProduct);

router.get('/top', getTopProducts);
router
  .route('/:id/reviews')
  .post(protect, writeLimiter, checkObjectId, createProductReview);

router
  .route('/:id')
  .get(attachOptionalUser, getProductById)
  .put(protect, admin, checkObjectId, updateProduct)
  .delete(protect, admin, checkObjectId, deleteProduct);

export default router;
