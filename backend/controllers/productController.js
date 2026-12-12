import mongoose from 'mongoose';
import { z } from 'zod';
import asyncHandler from '../middleware/asyncHandler.js';
import Product from '../models/productModel.js';
import Category from '../models/categoryModel.js';
import { PRODUCT_TYPES, SIZE_SYSTEMS } from '../config/storeConfig.js';

const safeImageUrlRegex = /^(https?:\/\/|\/images\/|\/uploads\/)/i;

const imageSchema = z.object({
  url: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(
      (val) => safeImageUrlRegex.test(val),
      'Image URL must be an /images/, /uploads/, or http(s) URL'
    ),
  alt: z.string().trim().max(200).optional().default(''),
  isPrimary: z.boolean().optional().default(false),
  sortOrder: z.number().int().min(0).optional().default(0),
});

const variantInputSchema = z.object({
  _id: z.string().optional(),
  sku: z.string().trim().min(2).max(64),
  size: z.string().trim().min(1).max(20),
  sizeSystem: z.enum(SIZE_SYSTEMS).default('APPAREL'),
  colorName: z.string().trim().max(40).optional().default(''),
  colorHex: z.string().trim().max(16).optional().default(''),
  stock: z.number().int().min(0),
  priceOverridePaise: z.number().int().min(0).nullable().optional(),
  images: z.array(imageSchema).optional().default([]),
  isActive: z.boolean().optional().default(true),
});

const productInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
  brand: z.string().trim().min(1).max(60).optional().default('Swaggin'),
  category: z.string().min(1),
  productType: z.enum(PRODUCT_TYPES).default('apparel'),
  shortDescription: z.string().trim().max(240).optional().default(''),
  description: z.string().trim().min(5).max(3000),
  images: z.array(imageSchema).min(1, 'At least one product image is required'),
  sellingPricePaise: z.number().int().min(100),
  mrpPaise: z.number().int().min(100).nullable().optional(),
  variants: z.array(variantInputSchema).min(1, 'At least one variant is required'),
  attributes: z.record(z.any()).optional().default({}),
  isFeatured: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  seoTitle: z.string().trim().max(120).optional().default(''),
  seoDescription: z.string().trim().max(240).optional().default(''),
});

function toSlug(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// @desc    Fetch products (public sees active products in active categories; admin can request all)
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const pageSize = Number(process.env.PAGINATION_LIMIT) || 12;
  const page = Math.max(1, Number(req.query.pageNumber) || 1);
  const includeInactive =
    req.query.includeInactive === 'true' && Boolean(req.user?.isAdmin);

  const filter = {};
  let activeCategoryIds = null;
  if (!includeInactive) {
    filter.isActive = true;
    const activeCategories = await Category.find({ isActive: true }).select('_id');
    activeCategoryIds = new Set(activeCategories.map((c) => c._id.toString()));
    filter.category = { $in: activeCategories.map((c) => c._id) };
  }

  if (req.query.category) {
    if (mongoose.Types.ObjectId.isValid(req.query.category)) {
      if (
        !includeInactive &&
        activeCategoryIds &&
        !activeCategoryIds.has(String(req.query.category))
      ) {
        return res.json({ products: [], page: 1, pages: 1, total: 0 });
      }
      filter.category = req.query.category;
    } else {
      const cat = await Category.findOne({ slug: req.query.category });
      if (!cat || (!includeInactive && !cat.isActive)) {
        return res.json({ products: [], page: 1, pages: 1, total: 0 });
      }
      filter.category = cat._id;
    }
  }

  if (req.query.keyword) {
    const escaped = String(req.query.keyword).replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );
    filter.$or = [
      { name: { $regex: escaped, $options: 'i' } },
      { shortDescription: { $regex: escaped, $options: 'i' } },
    ];
  }

  let sortOption = { createdAt: -1 };
  if (req.query.sort === 'price_asc') {
    sortOption = { sellingPricePaise: 1 };
  } else if (req.query.sort === 'price_desc') {
    sortOption = { sellingPricePaise: -1 };
  } else if (req.query.sort === 'featured') {
    sortOption = { isFeatured: -1, createdAt: -1 };
  }

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate('category', 'name slug productType isActive')
    .sort(sortOption)
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({
    products,
    page,
    pages: Math.max(1, Math.ceil(total / pageSize)),
    total,
  });
});

// @desc    Fetch single product by ObjectId or slug
// @route   GET /api/products/:idOrSlug
// @access  Public
const getProductById = asyncHandler(async (req, res) => {
  const param = req.params.id;
  const query = mongoose.Types.ObjectId.isValid(param)
    ? { _id: param }
    : { slug: param.toLowerCase() };

  const product = await Product.findOne(query).populate(
    'category',
    'name slug productType isActive'
  );

  const isAdmin = Boolean(req.user?.isAdmin);
  if (
    !product ||
    (!isAdmin && (!product.isActive || !product.category?.isActive))
  ) {
    res.status(404);
    throw new Error('Product not found');
  }

  res.json(product);
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const parsed = productInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const data = parsed.data;
  const slug = data.slug || toSlug(data.name);

  const slugExists = await Product.findOne({ slug });
  if (slugExists) {
    res.status(409);
    throw new Error('A product with this slug already exists');
  }

  const category = await Category.findById(data.category);
  if (!category) {
    res.status(400);
    throw new Error('Selected category does not exist');
  }

  const product = new Product({
    ...data,
    slug,
    user: req.user._id,
    currency: 'INR',
  });

  const createdProduct = await product.save();
  const populated = await createdProduct.populate(
    'category',
    'name slug productType isActive'
  );
  res.status(201).json(populated);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  const parsed = productInputSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const data = parsed.data;
  if (data.slug && data.slug !== product.slug) {
    const slugConflict = await Product.findOne({
      slug: data.slug,
      _id: { $ne: product._id },
    });
    if (slugConflict) {
      res.status(409);
      throw new Error('Slug is already used by another product');
    }
  }

  if (data.category) {
    const categoryExists = await Category.findById(data.category);
    if (!categoryExists) {
      res.status(400);
      throw new Error('Selected category does not exist');
    }
  }

  Object.assign(product, data);
  const updated = await product.save();
  const populated = await updated.populate(
    'category',
    'name slug productType isActive'
  );
  res.json(populated);
});

// @desc    Delete (or archive) a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    res.status(404);
    throw new Error('Product not found');
  }

  if (req.query.archive === 'true') {
    product.isActive = false;
    await product.save();
    return res.json({ message: 'Product archived', product });
  }

  await Product.deleteOne({ _id: product._id });
  res.json({ message: 'Product removed' });
});

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = asyncHandler(async (req, res) => {
  const reviewSchema = z.object({
    rating: z.number().min(1).max(5),
    comment: z.string().trim().min(3).max(1000),
  });

  const parsed = reviewSchema.safeParse({
    rating: Number(req.body.rating),
    comment: req.body.comment,
  });

  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const product = await Product.findById(req.params.id);
  if (!product || !product.isActive) {
    res.status(404);
    throw new Error('Product not found');
  }

  const alreadyReviewed = product.reviews.find(
    (r) => r.user.toString() === req.user._id.toString()
  );

  if (alreadyReviewed) {
    res.status(400);
    throw new Error('Product already reviewed');
  }

  product.reviews.push({
    name: req.user.name,
    rating: parsed.data.rating,
    comment: parsed.data.comment,
    user: req.user._id,
  });

  product.numReviews = product.reviews.length;
  product.rating =
    product.reviews.reduce((acc, item) => item.rating + acc, 0) /
    product.reviews.length;

  await product.save();
  res.status(201).json({ message: 'Review added' });
});

// @desc    Get featured / top active products
// @route   GET /api/products/top
// @access  Public
const getTopProducts = asyncHandler(async (req, res) => {
  const activeCategories = await Category.find({ isActive: true }).select('_id');
  const products = await Product.find({
    isActive: true,
    category: { $in: activeCategories.map((c) => c._id) },
  })
    .populate('category', 'name slug productType')
    .sort({ isFeatured: -1, rating: -1, createdAt: -1 })
    .limit(5);

  res.json(products);
});

export {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
  getTopProducts,
};
