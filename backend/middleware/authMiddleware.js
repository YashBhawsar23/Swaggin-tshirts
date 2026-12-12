import jwt from 'jsonwebtoken';
import asyncHandler from './asyncHandler.js';
import User from '../models/userModel.js';
import { logSecurityEvent } from '../utils/logger.js';

// User must be authenticated via signed HTTP-only JWT cookie
const protect = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.jwt;

  if (!token) {
    res.status(401);
    throw new Error('Not authorized, no token');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    });
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      logSecurityEvent('warn', 'auth.user_not_found', {
        ip: req.ip,
        path: req.originalUrl,
      });
      res.status(401);
      throw new Error('Not authorized, account not found');
    }

    req.user = user;
    next();
  } catch (error) {
    logSecurityEvent('warn', 'auth.token_invalid', {
      ip: req.ip,
      path: req.originalUrl,
      reason: error.message,
    });
    res.status(401);
    throw new Error('Not authorized, token failed');
  }
});

// User must be an admin
const admin = (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized');
  }

  if (req.user.isAdmin) {
    next();
  } else {
    logSecurityEvent('warn', 'auth.admin_forbidden', {
      ip: req.ip,
      path: req.originalUrl,
      userId: req.user._id?.toString() || null,
    });
    res.status(403);
    throw new Error('Not authorized as an admin');
  }
};

export { protect, admin };
