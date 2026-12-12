# SWAGGIN — Production Security Readiness Checklist

Use this checklist before and during deployment of Swaggin on Render + MongoDB Atlas + Razorpay Live/Test.

---

## 1. Environment & Secrets Hygiene
- [ ] `NODE_ENV=production` is configured in Render environment variables.
- [ ] `JWT_SECRET` is a freshly generated cryptographically random secret (>= 32 characters; `env.js` enforces >= 24 chars and rejects placeholder strings).
- [ ] `MONGO_URI` points strictly to a dedicated MongoDB Atlas cluster (`mongodb+srv://...`) with TLS enabled and least-privilege DB user credentials (Read/Write only on the application database, not Atlas cluster Admin).
- [ ] Render outbound IPs (or scoped network rules) are configured in MongoDB Atlas Network Access rather than leaving unnecessary broad database credentials unprotected.
- [ ] `ADMIN_EMAIL` and `ADMIN_PASSWORD` (>= 12 chars, unique strong password) are used only during initial `npm run data:seed` and rotated/removed if no longer needed for seeding.
- [ ] Zero `.env` secrets exist in Git history (`git log --all -- .env` contains no committed secrets).

## 2. Razorpay Payment Security
- [ ] Both `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` are configured together for the target environment (Test or Live — never mix Live secret with Test key).
- [ ] `RAZORPAY_WEBHOOK_SECRET` is configured in Render and matches the webhook secret set in the Razorpay Dashboard for `https://<your-domain>/api/payments/razorpay/webhook`.
- [ ] Razorpay Dashboard webhook events are subscribed to `payment.captured` and `payment.failed`.

## 3. Domain, TLS, Cookies, CORS & Headers
- [ ] `SITE_URL` matches the exact HTTPS production domain (e.g., `https://swaggin.onrender.com` or custom domain).
- [ ] `ALLOWED_ORIGINS` lists only exact HTTPS origins allowed to make credentialed browser requests (no `*` wildcard).
- [ ] Confirm `Secure` cookies work properly over HTTPS behind Render's reverse proxy (`trust proxy` is set to `1`).
- [ ] After deploying, inspect response headers on `https://<your-domain>/`:
  - `Content-Security-Policy` present (`object-src 'none'`, Razorpay checkout working).
  - `Strict-Transport-Security` present on HTTPS responses.
  - `X-Content-Type-Options: nosniff` present.
  - `X-Powered-By` absent.
  - `Cache-Control: no-store` present on `/api/users/profile` and `/api/orders/mine`.
- [ ] Confirm no `.js.map` source map files exist in deployed `frontend/build/static/js/`.

## 4. Storage & Backups
- [ ] Product images live under `frontend/public/images/...` (versioned assets) rather than relying purely on ephemeral Render disk `/uploads` (unless a Render Persistent Disk or object storage is mounted).
- [ ] Automated MongoDB Atlas backups/snapshots are enabled before launch.

## 5. Ongoing Maintenance
- [ ] Schedule a planned upgrade window for `mongoose` v9 (requires Mongoose v9 migration review) to clear the remaining upstream `mongodb` driver SRV advisory (`GHSA-qmhq-mh7j-xr7c`).
- [ ] Schedule a future frontend build toolchain migration off `react-scripts@5.0.1` (e.g., Vite) to resolve upstream CRA build-time `npm audit` findings cleanly.
- [ ] Monitor structured JSON security logs in Render (`auth.login_failed`, `auth.token_invalid`, `security.csrf_*`, `payment.*`, `rate_limit.*`, `server.error`).
