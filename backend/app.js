import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import productRoutes from './routes/productRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import userRoutes from './routes/userRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import storeRoutes from './routes/storeRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import { getSitemapXml } from './controllers/storeController.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import {
  sanitizeNoSql,
  csrfOriginCheck,
  noCacheSensitive,
  permissionsPolicy,
} from './middleware/securityMiddleware.js';
import { apiLimiter } from './middleware/rateLimiters.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), '..');

export function createApp() {
  const app = express();

  const isProduction = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      hsts: isProduction
        ? { maxAge: 31536000, includeSubDomains: true }
        : false,
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          defaultSrc: ["'self'"],
          baseUri: ["'self'"],
          objectSrc: ["'none'"],
          frameAncestors: ["'self'"],
          scriptSrc: ["'self'", 'https://checkout.razorpay.com'],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:', 'https://*.razorpay.com'],
          connectSrc: [
            "'self'",
            'https://api.razorpay.com',
            'https://lumberjack.razorpay.com',
            'https://checkout.razorpay.com',
          ],
          frameSrc: [
            "'self'",
            'https://api.razorpay.com',
            'https://checkout.razorpay.com',
          ],
          formAction: ["'self'", 'https://api.razorpay.com'],
          upgradeInsecureRequests: isProduction ? [] : null,
        },
      },
    })
  );
  app.use(permissionsPolicy);

  const envOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',')
    : ['http://localhost:3000', 'http://127.0.0.1:3000'];

  const allowedOrigins = Array.from(
    new Set(
      [
        ...envOrigins,
        process.env.SITE_URL || '',
        process.env.RENDER_EXTERNAL_URL || '',
      ]
        .map((o) => String(o).trim().replace(/\/$/, ''))
        .filter(Boolean)
    )
  );

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const hostOrigin = req.headers.host
        ? `${req.protocol}://${req.headers.host}`
        : null;
      const normalizedOrigin = origin ? origin.replace(/\/$/, '') : '';

      if (
        !origin ||
        normalizedOrigin === hostOrigin ||
        allowedOrigins.includes(normalizedOrigin) ||
        (process.env.NODE_ENV !== 'production' &&
          /^http:\/\/(localhost|127\.0\.0\.1):(3000|5000)$/.test(
            normalizedOrigin
          ))
      ) {
        return callback(null, { origin: true, credentials: true });
      }
      const corsErr = new Error('CORS origin not allowed');
      corsErr.statusCode = 403;
      return callback(corsErr);
    })
  );

  app.use(
    express.json({
      limit: '1mb',
      verify: (req, res, buf) => {
        if (req.originalUrl.startsWith('/api/payments/razorpay/webhook')) {
          req.rawBody = buf;
        }
      },
    })
  );
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));
  app.use(cookieParser());
  app.use(sanitizeNoSql);
  app.use(csrfOriginCheck(allowedOrigins));

  app.use('/api', apiLimiter);

  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'ok',
      environment: process.env.NODE_ENV || 'development',
      db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    });
  });

  app.use('/api/products', productRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/users', noCacheSensitive, userRoutes);
  app.use('/api/orders', noCacheSensitive, orderRoutes);
  app.use('/api/payments', noCacheSensitive, paymentRoutes);
  app.use('/api/store', storeRoutes);
  app.use('/api/upload', noCacheSensitive, uploadRoutes);
  app.get('/sitemap.xml', getSitemapXml);

  const uploadsPath = path.join(ROOT_DIR, 'uploads');
  app.use('/uploads', express.static(uploadsPath, { dotfiles: 'deny' }));

  if (process.env.NODE_ENV === 'production') {
    const buildDir = path.join(ROOT_DIR, 'frontend', 'build');
    app.use(express.static(buildDir, { dotfiles: 'deny' }));
    app.get('*', (req, res, next) => {
      if (req.path === '/api' || req.path.startsWith('/api/')) {
        return next();
      }
      return res.sendFile(path.join(buildDir, 'index.html'));
    });
  } else {
    app.get('/', (req, res) => {
      res.send('Swaggin API is running...');
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
