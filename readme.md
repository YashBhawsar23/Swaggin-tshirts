# Swaggin — Premium Indian Streetwear Platform

> **Wear Your Vibe.** Direct-to-consumer (D2C) Indian streetwear e-commerce platform built on the MERN stack, transformed from ProShop v2.

## Architecture Overview

- **Frontend (`frontend/`):** React 18, Redux Toolkit + RTK Query, React Router v6 (with `React.lazy` route-based code splitting), Tailwind CSS v4 (`@tailwindcss/cli`), Lucide React, `react-helmet-async`, `react-toastify`.
- **Backend (`backend/`):** Node.js, Express 4, Mongoose (MongoDB), JWT HTTP-only cookies (`SameSite=Strict`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `zod` validation, `multer` (memory storage + magic-byte validation), `razorpay`.
- **Currency & Math:** Integer **paise** (`100 paise = ₹1`) across database records, calculations, and Razorpay orders, formatted with `Intl.NumberFormat('en-IN')`.

---

## Initial Launch Scope & Future Expansion

- **Active Category:** `Oversized T-shirts` (`productType: 'apparel'`)
- **Development Catalog:** Exactly **5 oversized T-shirt products** with development placeholder names, INR sample pricing, size variants, and placeholder studio SVG imagery.
- **Future Expansion (Sneakers & Footwear):**
  - `Category` supports `productType: 'apparel' | 'footwear'` and `isActive` toggling.
  - `Product` validates `attributes` per `productType` and supports `sizeSystem: 'APPAREL' | 'UK' | 'EU'` on variants.
  - Inactive categories (e.g. Sneakers before launch) are hidden from storefront navigation, `/shop`, `/products`, and `/sitemap.xml`.

---

## Environment Variables

Copy `.env.example` to `.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swaggin
JWT_SECRET=replace_with_strong_random_secret_min_24_chars
PAGINATION_LIMIT=12
SITE_URL=http://localhost:3000

# Razorpay (Test Mode / Live)
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
RAZORPAY_WEBHOOK_SECRET=

# Store & Shipping Rules (in integer paise)
STANDARD_SHIPPING_PAISE=9900
FREE_SHIPPING_THRESHOLD_PAISE=99900
ENABLE_COD=false
COD_FEE_PAISE=4900
LOW_STOCK_THRESHOLD=5
ANNOUNCEMENT_ENABLED=true
ANNOUNCEMENT_TEXT=DROP 001 IS LIVE — COMPLIMENTARY SHIPPING ON ORDERS ABOVE ₹999
SERVICEABLE_PIN_PREFIXES=
ALLOWED_ORIGINS=http://localhost:3000
```

---

## Razorpay Setup Instructions

1. Create a Razorpay account and switch to **Test Mode** in the Razorpay Dashboard.
2. Generate API Keys (`Key ID` and `Key Secret`) and set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `.env`.
3. Configure a Razorpay Webhook pointing to `POST /api/payments/razorpay/webhook` subscribing to `payment.captured` and `payment.failed`, and set `RAZORPAY_WEBHOOK_SECRET` in `.env`.
4. All Razorpay orders use integer paise (`currency: "INR"`), HMAC-SHA256 signature verification, payment amount/currency/status verification, and idempotent duplicate-event handling.

---

## Product Images Configuration

- Development placeholder SVGs reside in `frontend/public/images/campaign/` and `frontend/public/images/products/`.
- Admin uploads via `POST /api/upload` and `POST /api/upload/multiple` validate JPEG/PNG/WebP magic bytes (`5 MB` limit) and store files via `backend/utils/storage.js` (local `uploads/` for development; swap `saveProductImage` / `deleteUploadedImage` to S3 or Cloudinary for production).

---

## Commands

```bash
# Install dependencies
npm install
npm install --prefix frontend

# Seed development data (blocked in NODE_ENV=production)
npm run data:import

# Migrate legacy ProShop documents safely (or rollback)
npm run data:migrate -- up
npm run data:migrate -- down

# Run development server (Backend + Tailwind Watch + React)
npm run dev

# Run tests
npm run test:backend
npm run test:frontend

# Production build
npm run build --prefix frontend
```

### Seeded Development Logins

- **Admin:** `admin@email.com` / `123456`
- **Customer:** `john@email.com` / `123456`
- **Customer:** `jane@email.com` / `123456`
