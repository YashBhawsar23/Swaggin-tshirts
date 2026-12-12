# SWAGGIN — Security Verification & Test Report

---

## 1. Automated Tests Executed & Passed

### A. Backend DB-Free Security Middleware, Header, CSRF & Signature Suite
**Command:** `node --test backend/tests/securityMiddleware.test.js`  
**Result:** **7 / 7 Passed (0 Failed, 0 Skipped)**

| Test Case | Verified Behaviour | Result |
|---|---|---|
| Hardened HTTP Security Headers | Confirms `X-Powered-By` stripped, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and strict CSP (`default-src 'self'`, `object-src 'none'`, Razorpay scripts) | Passed |
| Sensitive API Cache Control | Confirms `Cache-Control: no-store` on `/api/users/*`, `/api/orders/*`, `/api/payments/*` | Passed |
| CSRF Origin & Referer Blocking | Confirms `403` rejection for `Origin: https://evil.attacker`, `Origin: null`, and untrusted `Referer` on POST requests | Passed |
| NoSQL Injection & Prototype Pollution | Confirms `$gt`/`$ne` operators and `__proto__` keys are stripped safely without polluting `Object.prototype` | Passed |
| JWT Verification & Algorithm Pinning | Confirms unsigned `alg: none` and wrong-secret tokens return `401` | Passed |
| Missing Route JSON 404 | Confirms `/api/does-not-exist` returns structured JSON `404` without stack traces | Passed |
| Razorpay HMAC & Log Redaction | Confirms valid/tampered payment & webhook signatures via `timingSafeEqual` and `redactSensitive()` stripping passwords/JWTs/signatures | Passed |

---

### B. Frontend React Security, Cart, Wishlist & UI Suite
**Command:** `npm run test:frontend` (`react-scripts test --watchAll=false`)  
**Result:** **8 / 8 Passed (1 Suite, 0 Failed, 0 Skipped)**

| Test Case | Verified Behaviour | Result |
|---|---|---|
| Existing Storefront, Currency, Cart, Wishlist, Shipping, Image Config Tests (1–7) | Confirms zero regressions to INR calculations, shipping rules, guest wishlist, product cards, Indian shipping form, and Drop 001 photography config | Passed |
| Frontend Security Helpers Test (8) | Confirms `sanitizeRedirectPath` blocks `//evil.com`, `https://evil.com`, `javascript:alert(1)`, `/\evil.com`; `sanitizeExternalUrl` blocks `javascript:` & `data:`; `safeStorageGetJson` recovers cleanly from corrupted `localStorage` JSON | Passed |

---

### C. Syntax & Production Build Verification

- **Backend JS Syntax Check:** All `.js` files under `backend/` passed `node --check` cleanly with exit code `0`.
- **Frontend Production Build (`npm run build --prefix frontend` / `node scripts/build.js`):** Completed with exit code `0` (`main.62472d54.js` `139.3 kB` gzipped; non-blocking PostCSS calc warning pre-existing in Tailwind v4 CSS).
- **Source Map Suppression Check:** `Get-ChildItem "frontend\build" -Recurse -Filter "*.map"` confirmed **0 `.map` files** generated in production output (`GENERATE_SOURCEMAP=false`).

---

## 2. Dependency Vulnerability Audit Summary

- **Root Production (`npm audit --omit=dev`):** Reduced from **16 vulnerabilities (4 low, 1 moderate, 8 high, 3 critical)** down to **1 remaining upstream advisory (2 audit graph entries)** (`mongodb` `<7.8.0` SRV DNS validation advisory `GHSA-qmhq-mh7j-xr7c`, requiring a breaking major upgrade to `mongoose@9.13.4`).
- **Root Dev Dependencies (`npm audit`):** Remaining non-production build/dev advisories in `nodemon` (`semver`) and `markdown-toc` (`toml` / `gray-matter`), not loaded in production server runtime.
- **Frontend Tooling (`npm audit --prefix frontend`):** Pre-existing advisories reside primarily in `react-scripts@5.0.1` / Webpack 5 build-time toolchain dependencies (skipped `--force` because `npm audit fix --force` downgrades to `react-scripts@0.0.0`).

---

## 3. Full Backend DB-Backed Integration Tests (`npm run test:backend`)

**Command:** `npm run test:backend` (`node --test backend/tests/*.test.js` against local MongoDB `127.0.0.1:27017` / `swaggin_test`)  
**Result:** **19 / 19 Passed across 2 Suites (0 Failed, 0 Skipped)**

- **Suite 1 (`backend/tests/api.test.js` — 12 / 12 Passed):**
  1. Unauthenticated profile rejection (`401`), non-admin user list blocking (`403`), and exclusion of password hashes.
  2. Category visibility enforcement (inactive categories/products hidden from public storefront).
  3. Product & variant creation with duplicate SKU rejection (`400`).
  4. Server-side INR pricing integrity, atomic stock deduction (`409` on over-order), and order ownership isolation (`403`).
  5. Razorpay HMAC payment signature verification & idempotent webhook settlement.
  6. Order cancellation stock restoration.
  7. Upload auth enforcement & JPEG magic-byte spoofing rejection (`400`).
  8. Live `Cache-Control: no-store`, CSP, `Permissions-Policy`, and stripped `X-Powered-By` headers.
  9. Rejection of `alg=none`/forged JWTs (`401`), weak passwords (`400`), and admin self-demotion (`400`).
  10. CSRF `Origin`/`Referer` blocking (`403`), NoSQL `$gt`/`$ne`/`__proto__` sanitization, and inactive category ObjectId isolation.
  11. Duplicate SKU quantity-merge bypass block (`>20` -> `400`), `javascript:` URL blocking on `trackingUrl`/product images (`400`), and invalid ObjectId `400` handling.
  12. `redactSensitive()` log sanitization assertion.
- **Suite 2 (`backend/tests/securityMiddleware.test.js` — 7 / 7 Passed).**

