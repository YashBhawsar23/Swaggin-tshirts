import mongoose from 'mongoose';
import { z } from 'zod';
import asyncHandler from '../middleware/asyncHandler.js';
import generateToken from '../utils/generateToken.js';
import User from '../models/userModel.js';
import Product from '../models/productModel.js';
import { INDIAN_STATES_AND_UTS } from '../config/storeConfig.js';
import { logSecurityEvent } from '../utils/logger.js';

const strongPasswordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/;
const STRONG_PASSWORD_MESSAGE =
  'Password must be 8–128 characters and include at least one letter and one number';

const indianPhoneRegex = /^[6-9]\d{9}$/;
const indianPinRegex = /^[1-9]\d{5}$/;

export const indianAddressSchema = z.object({
  label: z.string().trim().max(30).optional().default('Home'),
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  phone: z
    .string()
    .trim()
    .regex(indianPhoneRegex, 'Enter a valid 10-digit Indian mobile number'),
  email: z.string().trim().email('Enter a valid email address'),
  houseFlat: z
    .string()
    .trim()
    .min(2, 'House/Flat number is required')
    .max(120),
  streetArea: z
    .string()
    .trim()
    .min(3, 'Street or area is required')
    .max(160),
  landmark: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().min(2, 'City is required').max(80),
  state: z
    .string()
    .trim()
    .refine(
      (val) => INDIAN_STATES_AND_UTS.includes(val),
      'Select a valid Indian State or Union Territory'
    ),
  pinCode: z
    .string()
    .trim()
    .regex(indianPinRegex, 'Enter a valid 6-digit Indian PIN code'),
  country: z.literal('India').optional().default('India'),
  isDefault: z.boolean().optional().default(false),
});

function formatUserResponse(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    isAdmin: user.isAdmin,
    addresses: user.addresses || [],
    wishlist: (user.wishlist || []).map((id) => id.toString()),
  };
}

// @desc    Auth user & get token
// @route   POST /api/users/auth
// @access  Public
const authUser = asyncHandler(async (req, res) => {
  const schema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error('Please enter a valid email and password');
  }

  const user = await User.findOne({ email: parsed.data.email.toLowerCase() });

  if (user && (await user.matchPassword(parsed.data.password))) {
    generateToken(res, user._id);
    logSecurityEvent('info', 'auth.login_success', {
      ip: req.ip,
      userId: user._id.toString(),
      isAdmin: user.isAdmin,
    });
    res.json(formatUserResponse(user));
  } else {
    logSecurityEvent('warn', 'auth.login_failed', {
      ip: req.ip,
      email: parsed.data.email.toLowerCase(),
    });
    res.status(401);
    throw new Error('Invalid email or password');
  }
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
    email: z.string().trim().email('Enter a valid email address'),
    password: z
      .string()
      .regex(strongPasswordRegex, STRONG_PASSWORD_MESSAGE),
    phone: z
      .string()
      .trim()
      .regex(indianPhoneRegex, 'Enter a valid 10-digit Indian mobile number')
      .optional()
      .or(z.literal('')),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const email = parsed.data.email.toLowerCase();
  const userExists = await User.findOne({ email });

  if (userExists) {
    res.status(400);
    throw new Error('User already exists');
  }

  const user = await User.create({
    name: parsed.data.name,
    email,
    phone: parsed.data.phone || '',
    password: parsed.data.password,
  });

  generateToken(res, user._id);
  res.status(201).json(formatUserResponse(user));
});

// @desc    Logout user / clear cookie
// @route   POST /api/users/logout
// @access  Public
const logoutUser = (req, res) => {
  res.clearCookie('jwt', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json(formatUserResponse(user));
});

// @desc    Update user profile & optionally change password
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const schema = z.object({
    name: z.string().trim().min(2).max(80).optional(),
    email: z.string().trim().email().optional(),
    phone: z
      .string()
      .trim()
      .regex(indianPhoneRegex, 'Enter a valid 10-digit Indian mobile number')
      .optional()
      .or(z.literal('')),
    currentPassword: z.string().optional(),
    newPassword: z
      .string()
      .regex(strongPasswordRegex, STRONG_PASSWORD_MESSAGE)
      .optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const { name, email, phone, currentPassword, newPassword } = parsed.data;

  if (email && email.toLowerCase() !== user.email) {
    const emailTaken = await User.findOne({
      email: email.toLowerCase(),
      _id: { $ne: user._id },
    });
    if (emailTaken) {
      res.status(409);
      throw new Error('Email is already registered');
    }
    user.email = email.toLowerCase();
  }

  if (name) user.name = name;
  if (phone !== undefined) user.phone = phone;

  if (newPassword) {
    if (!currentPassword) {
      res.status(400);
      throw new Error('Current password is required to set a new password');
    }
    const matches = await user.matchPassword(currentPassword);
    if (!matches) {
      res.status(401);
      throw new Error('Current password is incorrect');
    }
    user.password = newPassword;
  }

  const updatedUser = await user.save();
  res.json(formatUserResponse(updatedUser));
});

// @desc    Add a saved Indian shipping address
// @route   POST /api/users/addresses
// @access  Private
const addUserAddress = asyncHandler(async (req, res) => {
  const parsed = indianAddressSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  const addressData = parsed.data;
  if (addressData.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
    addressData.isDefault = true;
  }

  user.addresses.push(addressData);
  await user.save();
  res.status(201).json(user.addresses);
});

// @desc    Update a saved address
// @route   PUT /api/users/addresses/:addressId
// @access  Private
const updateUserAddress = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
    res.status(400);
    throw new Error('Invalid address ID');
  }

  const parsed = indianAddressSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const user = await User.findById(req.user._id);
  const address = user?.addresses.id(req.params.addressId);
  if (!address) {
    res.status(404);
    throw new Error('Address not found');
  }

  if (parsed.data.isDefault) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
  }

  Object.assign(address, parsed.data);
  await user.save();
  res.json(user.addresses);
});

// @desc    Delete a saved address
// @route   DELETE /api/users/addresses/:addressId
// @access  Private
const deleteUserAddress = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.addressId)) {
    res.status(400);
    throw new Error('Invalid address ID');
  }

  const user = await User.findById(req.user._id);
  const address = user?.addresses.id(req.params.addressId);
  if (!address) {
    res.status(404);
    throw new Error('Address not found');
  }

  address.deleteOne();
  if (user.addresses.length > 0 && !user.addresses.some((a) => a.isDefault)) {
    user.addresses[0].isDefault = true;
  }
  await user.save();
  res.json(user.addresses);
});

// @desc    Get authenticated user's wishlist (populated active products)
// @route   GET /api/users/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    match: { isActive: true },
    populate: { path: 'category', select: 'name slug isActive' },
  });

  const activeItems = (user?.wishlist || []).filter(
    (p) => p && p.isActive && p.category?.isActive !== false
  );
  res.json(activeItems);
});

// @desc    Toggle or add product to wishlist
// @route   POST /api/users/wishlist
// @access  Private
const toggleWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }

  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const user = await User.findById(req.user._id);
  const existsIndex = user.wishlist.findIndex(
    (id) => id.toString() === productId
  );

  let action = 'added';
  if (existsIndex >= 0) {
    user.wishlist.splice(existsIndex, 1);
    action = 'removed';
  } else {
    user.wishlist.push(product._id);
  }

  await user.save();
  res.json({
    action,
    wishlist: user.wishlist.map((id) => id.toString()),
  });
});

// @desc    Merge guest wishlist IDs after login
// @route   POST /api/users/wishlist/merge
// @access  Private
const mergeWishlist = asyncHandler(async (req, res) => {
  const productIds = Array.isArray(req.body.productIds)
    ? req.body.productIds.filter((id) => mongoose.Types.ObjectId.isValid(id))
    : [];

  const validProducts = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).select('_id');

  const user = await User.findById(req.user._id);
  const mergedSet = new Set(user.wishlist.map((id) => id.toString()));
  for (const p of validProducts) {
    mergedSet.add(p._id.toString());
  }

  user.wishlist = Array.from(mergedSet).map(
    (id) => new mongoose.Types.ObjectId(id)
  );
  await user.save();

  res.json({
    wishlist: user.wishlist.map((id) => id.toString()),
  });
});

// @desc    Remove product from wishlist
// @route   DELETE /api/users/wishlist/:productId
// @access  Private
const removeFromWishlist = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
    res.status(400);
    throw new Error('Invalid product ID');
  }
  const user = await User.findById(req.user._id);
  user.wishlist = user.wishlist.filter(
    (id) => id.toString() !== req.params.productId
  );
  await user.save();
  res.json({
    wishlist: user.wishlist.map((id) => id.toString()),
  });
});

// @desc    Get all users (never return password hashes)
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find({}).select('-password').sort({ createdAt: -1 });
  res.json(users);
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  if (user.isAdmin) {
    res.status(400);
    throw new Error('Cannot delete admin user');
  }
  await User.deleteOne({ _id: user._id });
  res.json({ message: 'User removed' });
});

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private/Admin
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  res.json(user);
});

// @desc    Update user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = asyncHandler(async (req, res) => {
  const schema = z.object({
    name: z.string().trim().min(2).max(80).optional(),
    email: z.string().trim().email().optional(),
    isAdmin: z.boolean().optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (
    user._id.toString() === req.user._id.toString() &&
    parsed.data.isAdmin === false
  ) {
    res.status(400);
    throw new Error('Cannot remove your own admin privileges');
  }

  if (parsed.data.email && parsed.data.email.toLowerCase() !== user.email) {
    const emailTaken = await User.findOne({
      email: parsed.data.email.toLowerCase(),
      _id: { $ne: user._id },
    });
    if (emailTaken) {
      res.status(409);
      throw new Error('Email is already registered');
    }
    user.email = parsed.data.email.toLowerCase();
  }

  if (parsed.data.name !== undefined) {
    user.name = parsed.data.name;
  }
  if (parsed.data.isAdmin !== undefined) {
    user.isAdmin = parsed.data.isAdmin;
  }

  const updatedUser = await user.save();
  logSecurityEvent('info', 'admin.user_updated', {
    adminId: req.user._id.toString(),
    targetUserId: updatedUser._id.toString(),
    isAdmin: updatedUser.isAdmin,
  });

  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    isAdmin: updatedUser.isAdmin,
  });
});

export {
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
};
