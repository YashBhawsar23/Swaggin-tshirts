import rateLimit from 'express-rate-limit';
import { logSecurityEvent } from '../utils/logger.js';

const isTest = () => process.env.NODE_ENV === 'test';

function buildLimiter({ windowMs, max, message, eventName }) {
  return rateLimit({
    windowMs,
    max: () => (isTest() ? 1000 : max),
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    handler: (req, res) => {
      logSecurityEvent('warn', eventName || 'security.rate_limit_exceeded', {
        ip: req.ip,
        method: req.method,
        path: req.originalUrl,
        userId: req.user?._id?.toString() || null,
      });
      res.status(429).json({ message });
    },
  });
}

export const apiLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many requests, please try again shortly.',
  eventName: 'rate_limit.api',
});

export const authLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many sign-in attempts. Please wait 15 minutes and try again.',
  eventName: 'rate_limit.auth',
});

export const registerLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: 15,
  message: 'Too many account registration attempts. Please try again later.',
  eventName: 'rate_limit.register',
});

export const paymentLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many payment requests. Please wait a moment and try again.',
  eventName: 'rate_limit.payment',
});

export const orderLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many order requests. Please try again shortly.',
  eventName: 'rate_limit.order',
});

export const writeLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 40,
  message: 'Too many submissions. Please wait a moment and try again.',
  eventName: 'rate_limit.write',
});
