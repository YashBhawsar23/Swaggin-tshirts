import express from 'express';
import {
  authUser,
  registerUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  addUserAddress,
  updateUserAddress,
  deleteUserAddress,
  getWishlist,
  toggleWishlistItem,
  mergeWishlist,
  removeFromWishlist,
  getUsers,
  deleteUser,
  getUserById,
  updateUser,
} from '../controllers/userController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import checkObjectId from '../middleware/checkObjectId.js';
import { authLimiter, registerLimiter } from '../middleware/rateLimiters.js';

const router = express.Router();

router
  .route('/')
  .post(registerLimiter, registerUser)
  .get(protect, admin, getUsers);
router.post('/auth', authLimiter, authUser);
router.post('/logout', logoutUser);

router
  .route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

router.route('/addresses').post(protect, addUserAddress);
router
  .route('/addresses/:addressId')
  .put(protect, updateUserAddress)
  .delete(protect, deleteUserAddress);

router
  .route('/wishlist')
  .get(protect, getWishlist)
  .post(protect, toggleWishlistItem);
router.post('/wishlist/merge', protect, mergeWishlist);
router.delete('/wishlist/:productId', protect, removeFromWishlist);

router
  .route('/:id')
  .delete(protect, admin, checkObjectId, deleteUser)
  .get(protect, admin, checkObjectId, getUserById)
  .put(protect, admin, checkObjectId, updateUser);

export default router;
