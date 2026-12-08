import { z } from 'zod';
import asyncHandler from '../middleware/asyncHandler.js';
import Category from '../models/categoryModel.js';
import Product from '../models/productModel.js';
import { PRODUCT_TYPES } from '../config/storeConfig.js';

const categoryBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, or hyphens')
    .optional(),
  description: z.string().trim().max(500).optional().default(''),
  parentCategory: z.string().nullable().optional(),
  productType: z.enum(PRODUCT_TYPES).default('apparel'),
  image: z.string().trim().optional().default(''),
  isActive: z.boolean().optional().default(true),
  displayOrder: z.number().int().min(0).optional().default(0),
});

function toSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// @desc    Get categories (active only for public; all for admin with ?includeInactive=true)
// @route   GET /api/categories
// @access  Public / Admin
const getCategories = asyncHandler(async (req, res) => {
  const includeInactive =
    req.query.includeInactive === 'true' && req.user?.isAdmin;
  const filter = includeInactive ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({
    displayOrder: 1,
    name: 1,
  });
  res.json(categories);
});

// @desc    Create a category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  const parsed = categoryBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const data = parsed.data;
  const slug = data.slug || toSlug(data.name);

  const existing = await Category.findOne({ slug });
  if (existing) {
    res.status(409);
    throw new Error('A category with this slug already exists');
  }

  const category = await Category.create({
    ...data,
    slug,
    parentCategory: data.parentCategory || null,
  });

  res.status(201).json(category);
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const parsed = categoryBodySchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const data = parsed.data;
  if (data.slug && data.slug !== category.slug) {
    const slugConflict = await Category.findOne({
      slug: data.slug,
      _id: { $ne: category._id },
    });
    if (slugConflict) {
      res.status(409);
      throw new Error('Category slug is already in use');
    }
  }

  Object.assign(category, data);
  const updated = await category.save();
  res.json(updated);
});

// @desc    Delete a category (only if unreferenced by products)
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  const linkedProducts = await Product.countDocuments({
    category: category._id,
  });
  if (linkedProducts > 0) {
    res.status(409);
    throw new Error(
      'Cannot delete a category that has linked products. Deactivate it instead.'
    );
  }

  await Category.deleteOne({ _id: category._id });
  res.json({ message: 'Category deleted' });
});

export { getCategories, createCategory, updateCategory, deleteCategory };
