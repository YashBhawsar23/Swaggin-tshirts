import express from 'express';
import multer from 'multer';
import { protect, admin } from '../middleware/authMiddleware.js';
import asyncHandler from '../middleware/asyncHandler.js';
import { writeLimiter } from '../middleware/rateLimiters.js';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  saveProductImage,
  deleteUploadedImage,
} from '../utils/storage.js';

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE_BYTES,
    files: 8,
  },
  fileFilter(req, file, cb) {
    if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed.'), false);
    }
  },
});

// Single image upload (backward-compatible field name: image)
router.post(
  '/',
  protect,
  admin,
  writeLimiter,
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        res.status(400);
        return next(err);
      }
      next();
    });
  },
  asyncHandler(async (req, res) => {
    if (!req.file) {
      res.status(400);
      throw new Error('No image file provided');
    }

    const saved = await saveProductImage({
      buffer: req.file.buffer,
      originalName: req.file.originalname,
    });

    res.status(200).json({
      message: 'Image uploaded successfully',
      image: saved.url,
      url: saved.url,
    });
  })
);

// Multiple image upload (field name: images, max 8)
router.post(
  '/multiple',
  protect,
  admin,
  writeLimiter,
  (req, res, next) => {
    upload.array('images', 8)(req, res, (err) => {
      if (err) {
        res.status(400);
        return next(err);
      }
      next();
    });
  },
  asyncHandler(async (req, res) => {
    if (!req.files || req.files.length === 0) {
      res.status(400);
      throw new Error('No image files provided');
    }

    const uploaded = [];
    for (const file of req.files) {
      const saved = await saveProductImage({
        buffer: file.buffer,
        originalName: file.originalname,
      });
      uploaded.push({
        url: saved.url,
        alt: '',
      });
    }

    res.status(200).json({
      message: 'Images uploaded successfully',
      images: uploaded,
    });
  })
);

// Safely delete an uploaded image
router.delete(
  '/',
  protect,
  admin,
  writeLimiter,
  asyncHandler(async (req, res) => {
    const deleted = await deleteUploadedImage(req.body?.url);
    res.json({ deleted });
  })
);

export default router;
