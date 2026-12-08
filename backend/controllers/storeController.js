import { z } from 'zod';
import asyncHandler from '../middleware/asyncHandler.js';
import { getStoreConfig, INDIAN_STATES_AND_UTS } from '../config/storeConfig.js';
import Category from '../models/categoryModel.js';
import Product from '../models/productModel.js';
import NewsletterSubscriber from '../models/newsletterModel.js';

// @desc    Get public store config, active categories & Indian states list
// @route   GET /api/store/config
// @access  Public
const getPublicStoreConfig = asyncHandler(async (req, res) => {
  const config = getStoreConfig();
  const activeCategories = await Category.find({ isActive: true })
    .select('name slug productType displayOrder')
    .sort({ displayOrder: 1, name: 1 });

  res.json({
    ...config,
    activeCategories,
    indianStates: INDIAN_STATES_AND_UTS,
  });
});

// @desc    Subscribe email to Swaggin drop alerts (with explicit consent)
// @route   POST /api/store/newsletter
// @access  Public
const subscribeNewsletter = asyncHandler(async (req, res) => {
  const schema = z.object({
    email: z.string().trim().email('Please enter a valid email address'),
    consentGiven: z.literal(true, {
      errorMap: () => ({
        message: 'Please accept email updates consent before subscribing',
      }),
    }),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await NewsletterSubscriber.findOne({ email });
  if (existing) {
    return res.status(200).json({
      message: 'This email is already subscribed to Swaggin drop alerts.',
    });
  }

  await NewsletterSubscriber.create({
    email,
    consentGiven: true,
    source: 'storefront',
  });

  res.status(201).json({
    message: 'Subscribed to Swaggin drop updates.',
  });
});

// @desc    Generate dynamic XML sitemap for active Swaggin pages & products
// @route   GET /sitemap.xml
// @access  Public
const getSitemapXml = asyncHandler(async (req, res) => {
  const baseUrl =
    process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;
  const activeCategories = await Category.find({ isActive: true }).select('_id');
  const activeProducts = await Product.find({
    isActive: true,
    category: { $in: activeCategories.map((c) => c._id) },
  }).select('slug updatedAt');

  const staticPaths = [
    '/',
    '/shop',
    '/about',
    '/contact',
    '/size-guide',
    '/shipping-policy',
    '/returns-policy',
    '/privacy-policy',
    '/terms',
  ];

  const urls = [
    ...staticPaths.map(
      (p) => `<url><loc>${baseUrl}${p}</loc><changefreq>weekly</changefreq></url>`
    ),
    ...activeProducts.map(
      (prod) =>
        `<url><loc>${baseUrl}/product/${prod.slug}</loc><lastmod>${prod.updatedAt.toISOString()}</lastmod><changefreq>daily</changefreq></url>`
    ),
  ];

  res.header('Content-Type', 'application/xml');
  res.send(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
  );
});

export { getPublicStoreConfig, subscribeNewsletter, getSitemapXml };
