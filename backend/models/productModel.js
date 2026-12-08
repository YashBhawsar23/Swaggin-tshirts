import mongoose from 'mongoose';
import { PRODUCT_TYPES, SIZE_SYSTEMS } from '../config/storeConfig.js';

const reviewSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
  },
  { timestamps: true }
);

const productImageSchema = mongoose.Schema(
  {
    url: { type: String, required: true, trim: true },
    alt: { type: String, default: '', trim: true },
    isPrimary: { type: Boolean, default: false },
    sortOrder: { type: Number, default: 0 },
  },
  { _id: true }
);

const variantSchema = mongoose.Schema(
  {
    sku: { type: String, required: true, trim: true, uppercase: true },
    size: { type: String, required: true, trim: true },
    sizeSystem: {
      type: String,
      enum: SIZE_SYSTEMS,
      required: true,
      default: 'APPAREL',
    },
    colorName: { type: String, default: '', trim: true },
    colorHex: { type: String, default: '', trim: true },
    stock: {
      type: Number,
      required: true,
      default: 0,
      min: [0, 'Variant stock cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Variant stock must be an integer',
      },
    },
    priceOverridePaise: {
      type: Number,
      min: [0, 'Price override cannot be negative'],
      default: null,
    },
    images: [productImageSchema],
    isActive: { type: Boolean, required: true, default: true },
  },
  { _id: true }
);

const productSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Product slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    brand: {
      type: String,
      required: true,
      default: 'Swaggin',
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Category reference is required'],
      ref: 'Category',
    },
    productType: {
      type: String,
      enum: PRODUCT_TYPES,
      required: true,
      default: 'apparel',
    },
    shortDescription: {
      type: String,
      default: '',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    images: {
      type: [productImageSchema],
      default: [],
    },
    sellingPricePaise: {
      type: Number,
      required: true,
      min: [0, 'Selling price cannot be negative'],
      validate: {
        validator: Number.isInteger,
        message: 'Selling price must be stored in integer paise',
      },
    },
    mrpPaise: {
      type: Number,
      min: [0, 'MRP cannot be negative'],
      default: null,
      validate: {
        validator: (v) => v === null || v === undefined || Number.isInteger(v),
        message: 'MRP must be stored in integer paise',
      },
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
      enum: ['INR'],
    },
    variants: {
      type: [variantSchema],
      default: [],
    },
    // Extensible product-type-specific attributes validated in pre('validate')
    attributes: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    reviews: [reviewSchema],
    rating: {
      type: Number,
      required: true,
      default: 0,
    },
    numReviews: {
      type: Number,
      required: true,
      default: 0,
    },
    isFeatured: {
      type: Boolean,
      required: true,
      default: false,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    seoTitle: {
      type: String,
      default: '',
      trim: true,
    },
    seoDescription: {
      type: String,
      default: '',
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

productSchema.virtual('primaryImage').get(function () {
  if (!this.images || this.images.length === 0) {
    return '/images/products/midnight-oversized-tee-front.svg';
  }
  const primary = this.images.find((img) => img.isPrimary);
  return (primary || this.images[0]).url;
});

productSchema.virtual('totalStock').get(function () {
  if (!this.variants || this.variants.length === 0) return 0;
  return this.variants
    .filter((v) => v.isActive)
    .reduce((sum, v) => sum + v.stock, 0);
});

productSchema.pre('validate', function (next) {
  // Validate MRP >= sellingPrice when MRP is provided
  if (
    this.mrpPaise !== null &&
    this.mrpPaise !== undefined &&
    this.mrpPaise < this.sellingPricePaise
  ) {
    return next(new Error('MRP cannot be less than selling price'));
  }

  // Prevent duplicate variant combinations (size + sizeSystem + colorName) and duplicate SKUs
  const comboSet = new Set();
  const skuSet = new Set();
  for (const variant of this.variants || []) {
    const comboKey = `${variant.sizeSystem}::${variant.size.toUpperCase()}::${(variant.colorName || '').toLowerCase()}`;
    if (comboSet.has(comboKey)) {
      return next(
        new Error(
          `Duplicate variant combination detected for size ${variant.size} (${variant.colorName || 'Default'})`
        )
      );
    }
    comboSet.add(comboKey);

    const skuKey = variant.sku.toUpperCase();
    if (skuSet.has(skuKey)) {
      return next(new Error(`Duplicate SKU detected: ${variant.sku}`));
    }
    skuSet.add(skuKey);
  }

  // Validate product-type-specific attributes schema
  const attrs = this.attributes || {};
  if (this.productType === 'apparel') {
    this.attributes = {
      fit: attrs.fit || 'Oversized Boxy Fit',
      fabricComposition: attrs.fabricComposition || '100% Combed Cotton',
      fabricGsm: attrs.fabricGsm ? Number(attrs.fabricGsm) : 240,
      neckType: attrs.neckType || 'Crew Neck',
      sleeveType: attrs.sleeveType || 'Drop-Shoulder Half Sleeve',
      careInstructions:
        attrs.careInstructions ||
        'Machine wash cold inside out. Do not bleach. Tumble dry low or line dry in shade. Do not iron directly on print.',
      sizeChart: Array.isArray(attrs.sizeChart) ? attrs.sizeChart : [],
    };
  } else if (this.productType === 'footwear') {
    this.attributes = {
      upperMaterial: attrs.upperMaterial || '',
      soleMaterial: attrs.soleMaterial || '',
      closureType: attrs.closureType || 'Lace-Up',
      sizeChart: Array.isArray(attrs.sizeChart) ? attrs.sizeChart : [],
    };
  }

  next();
});

productSchema.index({ isActive: 1, category: 1, createdAt: -1 });
productSchema.index({ 'variants.sku': 1 });

const Product = mongoose.model('Product', productSchema);

export default Product;
