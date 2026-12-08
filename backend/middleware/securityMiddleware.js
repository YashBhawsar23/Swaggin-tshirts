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
    if (!origin) {
      return next();
    }

    const hostOrigin = req.headers.host
      ? `${req.protocol}://${req.headers.host}`
      : null;

    if (
      origin === hostOrigin ||
      allowedOrigins.includes(origin) ||
      (process.env.NODE_ENV !== 'production' &&
        /^http:\/\/(localhost|127\.0\.0\.1):(3000|5000)$/.test(origin))
    ) {
      return next();
    }

    res.status(403);
    throw new Error('Blocked by CSRF origin validation');
  };
}
