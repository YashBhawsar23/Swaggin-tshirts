import path from 'path';
import express from 'express';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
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
} from './middleware/securityMiddleware.js';

dotenv.config();

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: false,
    })
  );

  const allowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim())
    : ['http://localhost:3000', 'http://127.0.0.1:3000'];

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
      return callback(new Error(`CORS origin not allowed: ${origin}`));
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

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'test' ? 1000 : 300,
    standardHeaders: true,
    legacyHeaders: false,
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: process.env.NODE_ENV === 'test' ? 200 : 30,
    message: {
      message: 'Too many authentication attempts. Try again shortly.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.use('/api', apiLimiter);
  app.use('/api/users/auth', authLimiter);

  app.use('/api/products', productRoutes);
  app.use('/api/categories', categoryRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/store', storeRoutes);
  app.use('/api/upload', uploadRoutes);
  app.get('/sitemap.xml', getSitemapXml);

  const __dirname = path.resolve();
  const uploadsPath = path.join(__dirname, '/uploads');
  app.use('/uploads', express.static(uploadsPath));

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.join(__dirname, '/frontend/build')));
    app.get('*', (req, res) =>
      res.sendFile(path.resolve(__dirname, 'frontend', 'build', 'index.html'))
    );
  } else {
    app.get('/', (req, res) => {
      res.send('Swaggin API is running...');
    });
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
