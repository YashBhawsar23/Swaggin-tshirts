import { logSecurityEvent } from '../utils/logger.js';

function cleanObject(value) {
  if (Array.isArray(value)) {
    return value.map(cleanObject);
  }
  if (value && typeof value === 'object') {
    const cleaned = {};
    for (const [key, val] of Object.entries(value)) {
      if (
        key.startsWith('$') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      cleaned[key] = cleanObject(val);
    }
    return cleaned;
  }
  return value;
}

/**
 * Strip MongoDB operator keys ($gt, $ne, etc.) and prototype pollution keys.
 */
export function sanitizeNoSql(req, res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = cleanObject(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = cleanObject(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = cleanObject(req.params);
  }
  next();
}

function isOriginAllowed(candidateOrigin, req, allowedOrigins) {
  if (!candidateOrigin || candidateOrigin === 'null') return false;
  const hostOrigin = req.headers.host
    ? `${req.protocol}://${req.headers.host}`
    : null;
  return (
    candidateOrigin === hostOrigin ||
    allowedOrigins.includes(candidateOrigin) ||
    (process.env.NODE_ENV !== 'production' &&
      /^http:\/\/(localhost|127\.0\.0\.1):(3000|5000)$/.test(candidateOrigin))
  );
}

/**
 * Validate browser Origin/Referer on cookie-authenticated state-changing calls
 * to add defense-in-depth alongside SameSite=Strict cookies.
 */
export function csrfOriginCheck(allowedOrigins = []) {
  return (req, res, next) => {
    const method = req.method.toUpperCase();
    if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
      return next();
    }

    // Razorpay webhooks carry HMAC signature verification rather than browser cookies
    if (req.originalUrl.startsWith('/api/payments/razorpay/webhook')) {
      return next();
    }

    const origin = req.headers.origin
      ? req.headers.origin.replace(/\/$/, '')
      : '';

    if (origin) {
      if (isOriginAllowed(origin, req, allowedOrigins)) {
        return next();
      }
      logSecurityEvent('warn', 'security.csrf_origin_blocked', {
        ip: req.ip,
        path: req.originalUrl,
        origin,
      });
      res.status(403);
      throw new Error('Blocked by CSRF origin validation');
    }

    // Fallback: validate Referer when Origin is absent
    const referer = req.headers.referer;
    if (referer) {
      try {
        const refOrigin = new URL(referer).origin.replace(/\/$/, '');
        if (isOriginAllowed(refOrigin, req, allowedOrigins)) {
          return next();
        }
      } catch {
        // Malformed referer falls through to block
      }
      logSecurityEvent('warn', 'security.csrf_referer_blocked', {
        ip: req.ip,
        path: req.originalUrl,
        referer,
      });
      res.status(403);
      throw new Error('Blocked by CSRF referer validation');
    }

    return next();
  };
}

/**
 * Prevent caching of sensitive authenticated customer/order/payment API responses.
 */
export function noCacheSensitive(req, res, next) {
  res.setHeader(
    'Cache-Control',
    'no-store, no-cache, must-revalidate, private'
  );
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
}

/**
 * Restrict powerful browser features via Permissions-Policy.
 */
export function permissionsPolicy(req, res, next) {
  res.setHeader(
    'Permissions-Policy',
    'camera=(), microphone=(), geolocation=(), usb=(), interest-cohort=(), payment=(self "https://checkout.razorpay.com")'
  );
  next();
}
