# SWAGGIN — Security Fixes & Remediation Log

This document records every security hardening change implemented in `f:\Swaggin\proshop-v2` without altering the UI, branding, cart/checkout flows, or public API contracts.

---

## 1. Backend Security Files Created

1. **`backend/utils/logger.js`**
   - Added `redactSensitive()` to strip `password`, `secret`, `token`, `jwt`, `cookie`, `authorization`, `signature`, `apikey`, and `keysecret` keys recursively before logging.
   - Added `logSecurityEvent(level, event, details)` emitting single-line structured JSON logs (suppressed in `NODE_ENV=test` unless `SECURITY_LOG_TEST=true`).

2. **`backend/middleware/rateLimiters.js`**
   - Replaced inline limiters in `app.js` with dedicated endpoint limiters (`apiLimiter`, `authLimiter`, `registerLimiter`, `paymentLimiter`, `orderLimiter`, `writeLimiter`), emitting structured `rate_limit.*` warnings on 429 blocks.

3. **`backend/tests/securityMiddleware.test.js`**
   - Added DB-independent automated security test suite covering HTTP headers, CSP, `Permissions-Policy`, `Cache-Control: no-store`, CSRF `Origin`/`Referer` enforcement, `sanitizeNoSql` + prototype pollution resistance, `alg:none`/forged JWT rejection, 404 handling, Razorpay signature verification, and log redaction.

---

## 2. Backend Files Hardened

| File | Changes Applied |
|---|---|
| `backend/app.js` | Disabled `X-Powered-By`; enabled tailored Helmet `contentSecurityPolicy` (`'self'`, Razorpay checkout/API frames & scripts, Google Fonts, `object-src 'none'`, `frame-ancestors 'self'`, prod `upgrade-insecure-requests`); added `Referrer-Policy`, prod `HSTS`, `Permissions-Policy`; applied `noCacheSensitive` on `/api/users`, `/api/orders`, `/api/payments`, `/api/upload`; set `{ dotfiles: 'deny' }` on static mounts; normalized CORS errors to HTTP `403`. |
| `backend/middleware/securityMiddleware.js` | Enhanced `csrfOriginCheck` with `'null'` origin rejection, `Referer` origin validation fallback when `Origin` is absent, and CSRF audit logging; added `noCacheSensitive` and `permissionsPolicy` middleware. |
| `backend/middleware/authMiddleware.js` | Pinned `jwt.verify(..., { algorithms: ['HS256'] })`; added security audit logs for invalid tokens, deleted users, and non-admin 403 rejections. |
| `backend/middleware/errorMiddleware.js` | Added explicit `CastError` -> `400 Invalid resource identifier` handling; added structured error logging on `>=500` responses; masked raw `>=500` error messages with `'Internal server error'` in production. |
| `backend/utils/generateToken.js` | Explicitly specified `algorithm: 'HS256'` when signing JWTs and `path: '/'` on the `jwt` HTTP-only cookie. |
| `backend/models/userModel.js` | Increased `bcrypt.genSalt` cost factor from `10` to `12` (compatible with existing hashes). |
| `backend/controllers/userController.js` | Enforced 8–128 char alphanumeric password policy on registration and profile password updates; added `ObjectId` checks on `:addressId` and `wishlist/:productId`; added Zod validation, duplicate-email conflict check, self-demotion protection, and audit logging on admin `PUT /api/users/:id`; logged failed/successful logins and included `path: '/'` on cookie clear. |
| `backend/routes/userRoutes.js` | Mounted `registerLimiter` on `POST /api/users` and `authLimiter` on `POST /api/users/auth`. |
| `backend/controllers/orderController.js` | Added `.max(50)` on `orderItems`; enforced `existing.qty + item.qty <= 20` after duplicate-line merging; restricted `trackingUrl` in `updateOrderFulfilment` to `http://`/`https://` URLs; validated `req.query.status` in `getOrders` against `ORDER_FULFILMENT_STATUSES`. |
| `backend/routes/orderRoutes.js` | Mounted `orderLimiter` on `POST /api/orders`. |
| `backend/controllers/paymentController.js` | Added `mongoose.Types.ObjectId.isValid(orderId)` validation in `createRazorpayOrder`, `verifyRazorpayPayment`, and `recordRazorpayFailure`; added Zod validation on `recordRazorpayFailure`; logged invalid signatures, replay attempts, and bad webhooks. |
| `backend/routes/paymentRoutes.js` | Mounted `paymentLimiter` on `/razorpay/order`, `/razorpay/verify`, and `/razorpay/failure`. |
| `backend/controllers/productController.js` | Enforced safe image URL protocols (`/images/`, `/uploads/`, or `http(s)://`); blocked public `?category=<inactiveObjectId>` visibility bypass in `getProducts`. |
| `backend/routes/productRoutes.js` | Pinned `algorithms: ['HS256']` in `attachOptionalUser`; mounted `writeLimiter` on `POST /:id/reviews`. |
| `backend/routes/categoryRoutes.js` | Pinned `algorithms: ['HS256']` in `attachOptionalUser`. |
| `backend/routes/storeRoutes.js` | Mounted `writeLimiter` on `POST /api/store/newsletter`. |
| `backend/routes/uploadRoutes.js` | Mounted `writeLimiter` on single upload, multi-upload, and image delete endpoints. |
| `backend/tests/api.test.js` | Added assertions for security headers, `no-store` cache control, `alg:none`/tampered JWT rejection, password rules, admin self-demotion guard, CSRF `Origin`/`Referer` blocking, NoSQL operator & `__proto__` stripping, inactive category bypass rejection, duplicate-item qty bypass rejection, `javascript:` URL blocking, invalid ObjectId handling, and log redaction. |

---

## 3. Frontend Security Files Created & Updated

| File | Changes Applied |
|---|---|
| `frontend/src/utils/security.js` | Created `sanitizeRedirectPath()`, `sanitizeExternalUrl()`, and `safeStorageGetJson()` security utilities. |
| `frontend/scripts/build.js` | Created cross-platform production build wrapper enforcing `GENERATE_SOURCEMAP=false` so webpack source maps are never published. |
| `frontend/package.json` | Updated `"build"` script to `"node scripts/build.js"`. |
| `frontend/src/screens/LoginScreen.jsx` | Sanitized `?redirect=` query parameter with `sanitizeRedirectPath()` to block open redirects. |
| `frontend/src/screens/RegisterScreen.jsx` | Sanitized `?redirect=` query parameter with `sanitizeRedirectPath()` to block open redirects. |
| `frontend/src/screens/OrderScreen.jsx` | Guarded `trackingUrl` href with `sanitizeExternalUrl()` and hardened link attribute to `rel='noopener noreferrer'`. |
| `frontend/src/slices/authSlice.js`, `cartSlice.js`, `wishlistSlice.js` | Replaced raw `JSON.parse(localStorage.getItem(...))` initialization with crash-safe `safeStorageGetJson()`. |
| `frontend/src/__tests__/swaggin.test.js` | Added unit tests for `sanitizeRedirectPath`, `sanitizeExternalUrl`, and `safeStorageGetJson`. |

---

## 4. Dependency Updates Executed

- Ran non-breaking `npm audit fix` at repository root (`package.json` / `package-lock.json`), updating `express` (`4.22.3`), `mongoose` (`7.8.15`), `mongodb` (`5.9.2`), `jws` (`3.2.3`), `cookie-parser` (`1.4.7`), `cookie` (`0.7.2`), `body-parser` (`1.20.9`), `qs` (`6.16.3`), `send` (`0.19.2`), `serve-static` (`1.16.3`), `path-to-regexp` (`0.1.13`), `proxy-addr` (`2.0.8`), `lodash` (`4.18.1`), and `socks` (`2.8.11`, removing `ip`).
