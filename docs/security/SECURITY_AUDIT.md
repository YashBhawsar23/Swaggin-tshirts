# SWAGGIN E-Commerce — Comprehensive Security Audit Report

**Target Application:** Swaggin MERN E-Commerce Platform (`f:\Swaggin\proshop-v2`)  
**Standards Applied:** OWASP Top 10 (2021), OWASP API Security Top 10 (2023), OWASP ASVS (Level 2 checks), CWE Top 25  
**Scope:** Backend API (`Express 4.x`, `Mongoose 7.x`, Node.js 22), MongoDB Data Layer, Razorpay Payment & Webhook Flows, File Uploads, HTTP Headers/CORS/CSRF, React Frontend (`React 18`, Redux Toolkit, React Router 6), Secrets & Build/Deployment Configuration, npm Dependencies.

---

## 1. Architecture & Attack Surface Summary

- **Frontend:** React 18 SPA (`frontend/src/`) bundled with `react-scripts 5.0.1` and Tailwind CSS v4 (`@tailwindcss/cli`), served from `frontend/build` by Express in production. State managed via Redux Toolkit (`authSlice`, `cartSlice`, `wishlistSlice`, RTK Query `apiSlice`) with `credentials: 'include'` cookie transport.
- **Backend API:** Express 4 REST API (`backend/app.js`, `backend/server.js`) backed by MongoDB/Mongoose (`backend/models/*`), Zod request validation, cookie-based HS256 JWT authentication (`jwt` HTTP-only cookie), `helmet`, `cors`, `express-rate-limit`, `multer` memory-buffer uploads, and Razorpay SDK/webhook HMAC-SHA256 verification.
- **Public Endpoints:** `GET /api/health`, `GET /sitemap.xml`, `GET /api/store/config`, `POST /api/store/newsletter`, `GET /api/products`, `GET /api/products/top`, `GET /api/products/:id`, `GET /api/categories`, `POST /api/users/auth`, `POST /api/users`, `POST /api/users/logout`, `GET /api/payments/config`, `POST /api/payments/razorpay/webhook` (HMAC-verified).
- **Customer Protected Endpoints (`protect`):** User profile & addresses (`/api/users/profile`, `/api/users/addresses/*`), wishlist (`/api/users/wishlist/*`), order creation/read/cancel/return (`/api/orders`, `/api/orders/mine`, `/api/orders/:id`, `/api/orders/:id/cancel`, `/api/orders/:id/return`), Razorpay payment order/verify/failure (`/api/payments/razorpay/*`), product reviews (`POST /api/products/:id/reviews`).
- **Admin Protected Endpoints (`protect` + `admin`):** User management (`/api/users`, `/api/users/:id`), product/category CRUD (`/api/products/*`, `/api/categories/*`), admin order listing/metrics/fulfilment (`/api/orders`, `/api/orders/admin/metrics`, `/api/orders/:id/fulfilment`), image upload/deletion (`/api/upload/*`).

---

## 2. Identified Vulnerabilities & Security Findings

### Finding 1 — `Content-Security-Policy` Disabled & Missing `Permissions-Policy` (`Medium`, Fixed)
- **Location:** `backend/app.js`
- **Root Cause:** `helmet({ contentSecurityPolicy: false })` completely disabled Content Security Policy, `Permissions-Policy` was absent, and `x-powered-by` was not explicitly suppressed alongside HSTS/Referrer-Policy configuration.
- **Impact:** Increases blast radius of any future DOM/script injection (CWE-693 / OWASP A05:2021 Security Misconfiguration).
- **Remediation:** Enabled a strict, tailored CSP allowing `'self'`, Google Fonts (`fonts.googleapis.com`, `fonts.gstatic.com`), and Razorpay Checkout (`https://checkout.razorpay.com`, `https://api.razorpay.com`, `https://lumberjack.razorpay.com`), setting `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'self'`, strict `Referrer-Policy`, production HSTS, explicit `app.disable('x-powered-by')`, and `Permissions-Policy`.

### Finding 2 — Duplicate Order Line-Item Quantity Cap Bypass (`Medium`, Fixed)
- **Location:** `backend/controllers/orderController.js` (`addOrderItems`)
- **Root Cause:** Zod validated `qty <= 20` on individual array elements before duplicate `productId::variantId` lines were merged, and `orderItems` had no upper array-length bound.
- **Impact:** Submitting multiple duplicate `{ productId, variantId, qty: 20 }` entries could bypass the intended 20-unit per-item limit and inflate reservation batches (CWE-840 / API4 Unrestricted Resource Consumption).
- **Remediation:** Added `.max(50)` on `orderItems` and enforced `existing.qty + item.qty <= 20` inside the server-side merge loop.

### Finding 3 — Arbitrary URL Schemes in `trackingUrl` and Product Image URLs (`High`/`Medium`, Fixed)
- **Location:** `backend/controllers/orderController.js` (`updateOrderFulfilment`), `backend/controllers/productController.js` (`imageSchema`), `frontend/src/screens/OrderScreen.jsx`
- **Root Cause:** `trackingUrl` and `image.url` accepted arbitrary non-empty strings without URL protocol validation, and `OrderScreen.jsx` rendered `<a href={order.shippingDetails.trackingUrl} rel='noreferrer'>` directly.
- **Impact:** If malicious or compromised data entered `trackingUrl` (e.g., `javascript:alert(1)`), clicking the link could execute script in the victim's origin (CWE-79 Stored XSS) and leaked `noopener` window context (`rel='noreferrer'` without `noopener` on older targets).
- **Remediation:** Enforced `http:`/`https:` protocol allowlisting via Zod + `new URL()` on `trackingUrl`, restricted product image URLs to `/images/`, `/uploads/`, or `http(s)://`, and added `sanitizeExternalUrl()` + `rel='noopener noreferrer'` in `OrderScreen.jsx`.

### Finding 4 — Open Redirect via Unvalidated `redirect` Query Parameter (`Medium`, Fixed)
- **Location:** `frontend/src/screens/LoginScreen.jsx`, `frontend/src/screens/RegisterScreen.jsx`
- **Root Cause:** Both screens passed `new URLSearchParams(search).get('redirect')` directly into `navigate(redirect)`.
- **Impact:** Crafted links such as `/login?redirect=//evil.example` could trigger unexpected navigation behavior (CWE-601 Open Redirect).
- **Remediation:** Added `sanitizeRedirectPath()` in `frontend/src/utils/security.js` restricting redirects to internal single-slash relative paths (`/path`), rejecting `//`, `/\`, backslashes, and protocol strings.

### Finding 5 — JWT Verification Missing Explicit Algorithm Pinning (`Medium`, Fixed)
- **Location:** `backend/middleware/authMiddleware.js`, `backend/utils/generateToken.js`, `backend/routes/productRoutes.js`, `backend/routes/categoryRoutes.js`
- **Root Cause:** `jwt.verify()` and `jwt.sign()` omitted explicit `algorithms: ['HS256']` / `algorithm: 'HS256'`.
- **Impact:** Defense-in-depth weakness against algorithm confusion if signing configuration or key handling ever changed (CWE-347).
- **Remediation:** Explicitly pinned `algorithm: 'HS256'` on token generation and `algorithms: ['HS256']` on all `jwt.verify()` calls; set explicit `path: '/'` on auth cookie set/clear.

### Finding 6 — Inactive Category Filter Bypass in Public Product Query (`Medium`, Fixed)
- **Location:** `backend/controllers/productController.js` (`getProducts`)
- **Root Cause:** When `req.query.category` was a valid MongoDB `ObjectId`, `filter.category = req.query.category` overwrote the `{ $in: activeCategories }` constraint for public callers.
- **Impact:** Unauthenticated users passing an inactive category's ObjectId could view products belonging to deactivated categories (CWE-639 / Broken Object Level Visibility).
- **Remediation:** Checked `activeCategoryIds.has(String(req.query.category))` when `!includeInactive`, returning empty results for inactive category IDs.

### Finding 7 — Missing Rate Limiting on Registration, Orders, Payments, Reviews, Newsletter & Uploads (`Medium`, Fixed)
- **Location:** `backend/app.js`, `backend/routes/userRoutes.js`, `orderRoutes.js`, `paymentRoutes.js`, `productRoutes.js`, `storeRoutes.js`, `uploadRoutes.js`
- **Root Cause:** Only `/api/users/auth` had a strict rate limiter (`authLimiter`), while registration, order creation, Razorpay verify/order, newsletter signup, reviews, and uploads relied only on the 300-req/15m global API limiter.
- **Impact:** Weakens brute-force, automated account creation, payment verification probing, and spam resistance (OWASP API4:2023).
- **Remediation:** Created dedicated `backend/middleware/rateLimiters.js` (`authLimiter`, `registerLimiter`, `paymentLimiter`, `orderLimiter`, `writeLimiter`) with structured audit logging on 429 triggers.

### Finding 8 — Admin `updateUser` Missing Schema Validation & Self-Demotion Guard (`Medium`, Fixed)
- **Location:** `backend/controllers/userController.js` (`updateUser`)
- **Root Cause:** `PUT /api/users/:id` directly assigned `req.body.name`, `req.body.email`, `req.body.isAdmin` without Zod validation, duplicate-email conflict check, or guard against an admin removing their own `isAdmin` role.
- **Impact:** Allows malformed email/name data, unhandled duplicate-key 500s, and accidental admin lockout (CWE-20 / CWE-284).
- **Remediation:** Added Zod schema validation, duplicate email 409 check, self-demotion 400 guard, and audit logging.

### Finding 9 — Unvalidated ObjectIds & Raw Server Error Message Risk (`Low`/`Medium`, Fixed)
- **Location:** `backend/controllers/paymentController.js`, `backend/controllers/userController.js`, `backend/controllers/orderController.js`, `backend/middleware/errorMiddleware.js`
- **Root Cause:** `orderId` in Razorpay endpoints, `:addressId`, `wishlist/:productId`, and `req.query.status` in `getOrders` were not validated before querying MongoDB, and `errorHandler` did not map `CastError` to 400 or redact 5xx internal error messages in production.
- **Impact:** Malformed IDs triggered Mongoose `CastError` 500 responses instead of clean 400 errors (CWE-209 Information Exposure Through an Error Message).
- **Remediation:** Added `ObjectId.isValid()` / Zod / enum validation across those handlers, handled `err.name === 'CastError'` (`400`) in `errorHandler`, and masked `statusCode >= 500` error messages with `'Internal server error'` in production while logging safely server-side.

### Finding 10 — Weak Password Policy, Low Bcrypt Cost, & CSRF `Referer` Gap (`Medium`, Fixed)
- **Location:** `backend/controllers/userController.js`, `backend/models/userModel.js`, `backend/middleware/securityMiddleware.js`
- **Root Cause:** Passwords allowed 6-character weak strings (`123456`), used bcrypt cost `10`, and `csrfOriginCheck` skipped validation when `Origin` was omitted even if a malicious `Referer` was present.
- **Impact:** Weak credential resilience against stuffing/cracking and weaker CSRF defense-in-depth (OWASP A07:2021).
- **Remediation:** Enforced 8–128 char letter+number password complexity on registration and password changes, increased bcrypt salt rounds to `12` for new hashes, added `Referer` origin validation fallback and explicit `'null'` origin rejection in `csrfOriginCheck`, and added `Cache-Control: no-store` on `/api/users`, `/api/orders`, `/api/payments`, `/api/upload`.

### Finding 11 — Missing Structured Security Audit Logging (`Medium`, Fixed)
- **Location:** Across auth, admin, order, and payment flows
- **Root Cause:** Security-relevant events (failed logins, rejected JWTs, admin denials, invalid payment/webhook signatures, rate-limit hits) were not recorded in a sanitized structured format.
- **Remediation:** Added `backend/utils/logger.js` (`logSecurityEvent`, `redactSensitive`) redacting passwords, JWTs, cookies, tokens, and Razorpay signatures before logging.

### Finding 12 — Frontend Production Source Maps & Unchecked `localStorage` JSON Parsing (`Low`/`Medium`, Fixed)
- **Location:** `frontend/package.json`, `frontend/src/slices/authSlice.js`, `cartSlice.js`, `wishlistSlice.js`
- **Root Cause:** `react-scripts build` defaults to emitting `.map` source maps in production bundles, and `JSON.parse(localStorage.getItem(...))` lacked `try/catch`.
- **Remediation:** Added `frontend/scripts/build.js` setting `GENERATE_SOURCEMAP=false` cross-platform and `safeStorageGetJson()` across Redux slices.

### Finding 13 — Vulnerable Third-Party npm Dependencies (`Critical`/`High`/`Moderate`, Partially Fixed — Remaining Documented)
- **Root Cause Dependencies (Root pre-fix):** 16 production vulnerabilities (including `express <=4.22.2`, `mongoose 7.0.1` -> `mongodb 5.1.0`, `body-parser`, `cookie`, `qs`, `send`/`serve-static`, `path-to-regexp`, `proxy-addr`, `jws`, `lodash`, `ip`).
- **Remediation Applied:** Ran non-breaking `npm audit fix` at root, resolving Express (`4.22.3`), Mongoose (`7.8.15`), `mongodb` (`5.9.2`), `jws` (`3.2.3`), `cookie` (`0.7.2`), `cookie-parser` (`1.4.7`), `body-parser` (`1.20.9`), `qs` (`6.16.3`), `lodash` (`4.18.1`), `send`/`serve-static`, `path-to-regexp`, `proxy-addr`, and removing vulnerable `ip`.
- **Remaining Unpatched Without Breaking Major Upgrades (Tracked):**
  - Root production: `mongodb` `<7.8.0` (`GHSA-qmhq-mh7j-xr7c` SRV DNS validation advisory; requires `mongoose@9.13.4` major upgrade). Mitigated operationally by using a trusted, pinned `MONGO_URI` in environment configuration rather than arbitrary user-supplied URIs.
  - Root dev-only: `nodemon@2.0.22` (`semver`) and `markdown-toc` (`toml` / `gray-matter`); neither runs in the production server runtime.
  - Frontend build/dev tooling (`react-scripts@5.0.1`): `npm audit --prefix frontend` reports advisories predominantly inside `react-scripts` / webpack build-time packages (not executed in the browser runtime bundle; resolving requires ejecting or migrating off `react-scripts 5`, e.g. to Vite).
- **Note on `authSlice.js` / `localStorage` User Profile Cache:** Non-sensitive session UX display data (`name`, `email`, `isAdmin`, `addresses`, `wishlist`) remains stored in `localStorage` (`userInfo`) per existing Redux UX contract, while authentication proof (`jwt`) remains strictly inside an `HttpOnly`, `SameSite=Strict`, `Secure` (production) cookie inaccessible to JavaScript.

---

## 3. OWASP Top 10 Mapping Summary

| OWASP Category | Status | Key Controls Verified / Hardened |
|---|---|---|
| **A01 Broken Access Control** | Hardened | Server `protect` + `admin` middleware, order ownership checks, admin self-demotion guard, inactive category ObjectId fix |
| **A02 Cryptographic Failures** | Hardened | `bcrypt` cost 12, HS256-pinned JWTs, `HttpOnly` + `SameSite=Strict` + prod `Secure` cookies, HMAC-SHA256 `timingSafeEqual` webhooks |
| **A03 Injection** | Hardened | Zod schemas across controllers, `sanitizeNoSql` operator & prototype key stripping, regex escaping on search, URL protocol allowlists |
| **A04 Insecure Design** | Hardened | Server-side authoritative paise pricing, atomic `$inc` stock reservation + rollback, duplicate-line merged qty cap (`<=20`), webhook idempotency |
| **A05 Security Misconfiguration** | Hardened | Strict Helmet CSP + HSTS + `Permissions-Policy` + `Referrer-Policy`, `no-store` sensitive API headers, disabled prod source maps, `dotfiles: 'deny'` |
| **A06 Vulnerable Components** | Partially Mitigated | Root prod dependencies updated via `npm audit fix`; remaining `mongoose 9` / CRA 5 major upgrades documented for scheduled maintenance |
| **A07 Authentication Failures** | Hardened | 8+ char mixed password rules, login/register rate limiting, generic login error messages, clean `CastError`/token rejection |
| **A08 Integrity Failures** | Hardened | Signed JWTs (`HS256`), Razorpay signature & server amount/currency verification, image magic-byte check |
| **A09 Logging & Monitoring** | Hardened | Structured JSON security logger (`backend/utils/logger.js`) with credential/token redaction |
| **A10 SSRF** | Hardened | Server never fetches user-supplied URLs; uploaded images use local memory buffer + magic bytes; image URLs allowlisted |
