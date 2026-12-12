import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../controllers/categoryController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import checkObjectId from '../middleware/checkObjectId.js';

const router = express.Router();

// Optionally attach req.user if JWT cookie present so admin can query ?includeInactive=true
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
  .get(attachOptionalUser, getCategories)
  .post(protect, admin, createCategory);

router
  .route('/:id')
  .put(protect, admin, checkObjectId, updateCategory)
  .delete(protect, admin, checkObjectId, deleteCategory);

export default router;
