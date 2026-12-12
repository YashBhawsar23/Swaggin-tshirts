import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { z } from 'zod';
import asyncHandler from '../middleware/asyncHandler.js';
import Order from '../models/orderModel.js';
import Product from '../models/productModel.js';
import User from '../models/userModel.js';
import { calcPrices } from '../utils/calcPrices.js';
import { reserveVariantStock, restoreVariantStock } from '../utils/inventory.js';
import { indianAddressSchema } from './userController.js';
import {
  getStoreConfig,
  ORDER_FULFILMENT_STATUSES,
} from '../config/storeConfig.js';
import { logSecurityEvent } from '../utils/logger.js';

const safeHttpUrl = z
  .string()
  .trim()
  .max(300)
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Tracking URL must start with http:// or https://' }
  );

const orderItemInputSchema = z.object({
  productId: z.string().refine((id) => mongoose.Types.ObjectId.isValid(id), {
    message: 'Invalid product ID',
  }),
  variantId: z.string().refine((id) => mongoose.Types.ObjectId.isValid(id), {
    message: 'Invalid variant ID',
  }),
  qty: z.number().int().min(1).max(20),
});

function generateOrderNumber() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SWG-${year}-${suffix}`;
}

// @desc    Create new order (authoritative DB pricing + atomic variant stock reservation)
// @route   POST /api/orders
// @access  Private
const addOrderItems = asyncHandler(async (req, res) => {
  const schema = z.object({
    orderItems: z
      .array(orderItemInputSchema)
      .min(1, 'No order items')
      .max(50, 'Too many items in a single order'),
    shippingAddress: indianAddressSchema,
    paymentMethod: z.enum(['Razorpay', 'COD']).default('Razorpay'),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const { orderItems, shippingAddress, paymentMethod } = parsed.data;
  const config = getStoreConfig();

  if (paymentMethod === 'COD' && !config.shipping.enableCod) {
    res.status(400);
    throw new Error('Cash on Delivery is currently disabled.');
  }

  if (
    config.shipping.serviceablePinPrefixes.length > 0 &&
    !config.shipping.serviceablePinPrefixes.some((prefix) =>
      shippingAddress.pinCode.startsWith(prefix)
    )
  ) {
    res.status(400);
    throw new Error(
      `Delivery is not currently configured for PIN code ${shippingAddress.pinCode}.`
    );
  }

  // Merge any duplicate product+variant lines in request safely and enforce per-SKU max qty
  const mergedMap = new Map();
  for (const item of orderItems) {
    const key = `${item.productId}::${item.variantId}`;
    const existing = mergedMap.get(key);
    if (existing) {
      if (existing.qty + item.qty > 20) {
        res.status(400);
        throw new Error('Maximum 20 units per size/variant allowed per order');
      }
      existing.qty += item.qty;
    } else {
      mergedMap.set(key, { ...item });
    }
  }
  const normalizedItems = Array.from(mergedMap.values());

  const productsFromDB = await Product.find({
    _id: { $in: normalizedItems.map((x) => x.productId) },
    isActive: true,
  });

  const dbOrderItems = normalizedItems.map((clientItem) => {
    const product = productsFromDB.find(
      (p) => p._id.toString() === clientItem.productId
    );
    if (!product) {
      res.status(404);
      throw new Error(`Product ${clientItem.productId} is no longer available`);
    }

    const variant = product.variants.id(clientItem.variantId);
    if (!variant || !variant.isActive) {
      res.status(400);
      throw new Error(`Selected variant for "${product.name}" is unavailable`);
    }

    if (variant.stock < clientItem.qty) {
      res.status(409);
      throw new Error(
        `Only ${variant.stock} unit(s) remaining for "${product.name}" (${variant.size})`
      );
    }

    const unitPricePaise =
      variant.priceOverridePaise ?? product.sellingPricePaise;
    const primaryImg =
      (variant.images && variant.images[0]?.url) ||
      product.primaryImage ||
      '/images/products/midnight-oversized-tee-front.svg';

    return {
      product: product._id,
      variantId: variant._id,
      sku: variant.sku,
      name: product.name,
      slug: product.slug,
      image: primaryImg,
      size: variant.size,
      sizeSystem: variant.sizeSystem,
      colorName: variant.colorName || '',
      colorHex: variant.colorHex || '',
      qty: clientItem.qty,
      unitPricePaise,
      lineTotalPaise: unitPricePaise * clientItem.qty,
    };
  });

  const pricing = calcPrices(dbOrderItems, paymentMethod);

  // Atomically reserve stock before creating order; roll back if order save fails
  await reserveVariantStock(dbOrderItems);

  try {
    const order = await Order.create({
      orderNumber: generateOrderNumber(),
      orderItems: dbOrderItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      paymentStatus: 'Pending',
      fulfilmentStatus:
        paymentMethod === 'COD' ? 'Confirmed' : 'Pending Payment',
      stockDeducted: true,
      stockRestored: false,
      ...pricing,
    });

    res.status(201).json(order);
  } catch (err) {
    await restoreVariantStock(dbOrderItems);
    throw err;
  }
});

// @desc    Get logged-in user's orders
// @route   GET /api/orders/mine
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({
    createdAt: -1,
  });
  res.json(orders);
});

// @desc    Get order by ID (owner or admin only)
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    'user',
    'name email'
  );

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const isOwner = order.user._id.toString() === req.user._id.toString();
  if (!isOwner && !req.user.isAdmin) {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.json(order);
});

// @desc    Cancel order (owner or admin) and restore reserved variant stock
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const isOwner = order.user.toString() === req.user._id.toString();
  if (!isOwner && !req.user.isAdmin) {
    res.status(403);
    throw new Error('Not authorized to cancel this order');
  }

  const cancellableStatuses = ['Pending Payment', 'Confirmed', 'Processing'];
  if (!cancellableStatuses.includes(order.fulfilmentStatus)) {
    res.status(400);
    throw new Error(
      `Order cannot be cancelled once it is in "${order.fulfilmentStatus}" status`
    );
  }

  if (order.stockDeducted && !order.stockRestored) {
    await restoreVariantStock(order.orderItems);
    order.stockRestored = true;
  }

  order.fulfilmentStatus = 'Cancelled';
  order.cancellationReason = String(req.body.reason || 'Cancelled by user').slice(
    0,
    300
  );

  const updated = await order.save();
  res.json(updated);
});

// @desc    Request return on delivered order
// @route   PUT /api/orders/:id/return
// @access  Private
const requestOrderReturn = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to request return for this order');
  }

  if (order.fulfilmentStatus !== 'Delivered') {
    res.status(400);
    throw new Error('Returns can only be requested for delivered orders');
  }

  const reason = String(req.body.reason || '').trim();
  if (reason.length < 4) {
    res.status(400);
    throw new Error('Please provide a reason for the return request');
  }

  order.fulfilmentStatus = 'Return Requested';
  order.returnReason = reason.slice(0, 500);
  const updated = await order.save();
  res.json(updated);
});

// @desc    Admin update order fulfilment status & courier tracking
// @route   PUT /api/orders/:id/fulfilment
// @access  Private/Admin
const updateOrderFulfilment = asyncHandler(async (req, res) => {
  const schema = z.object({
    fulfilmentStatus: z.enum(ORDER_FULFILMENT_STATUSES),
    courierName: z.string().trim().max(80).optional(),
    trackingNumber: z.string().trim().max(120).optional(),
    trackingUrl: safeHttpUrl.optional(),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const { fulfilmentStatus, courierName, trackingNumber, trackingUrl } =
    parsed.data;

  // Restore inventory if cancelling or marking returned (only once)
  if (
    (fulfilmentStatus === 'Cancelled' || fulfilmentStatus === 'Returned') &&
    order.stockDeducted &&
    !order.stockRestored
  ) {
    await restoreVariantStock(order.orderItems);
    order.stockRestored = true;
  }

  order.fulfilmentStatus = fulfilmentStatus;
  if (fulfilmentStatus === 'Delivered') {
    order.isDelivered = true;
    order.deliveredAt = order.deliveredAt || new Date();
  }
  if (fulfilmentStatus === 'Refunded') {
    order.paymentStatus = 'Refunded';
  }

  if (courierName !== undefined) {
    order.shippingDetails.courierName = courierName;
  }
  if (trackingNumber !== undefined) {
    order.shippingDetails.trackingNumber = trackingNumber;
  }
  if (trackingUrl !== undefined) {
    order.shippingDetails.trackingUrl = trackingUrl;
  }
  if (fulfilmentStatus === 'Shipped' && !order.shippingDetails.shippedAt) {
    order.shippingDetails.shippedAt = new Date();
  }

  const updated = await order.save();
  res.json(updated);
});

// @desc    Get all orders (admin, with optional search & status filter)
// @route   GET /api/orders
// @access  Private/Admin
const getOrders = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status) {
    const status = String(req.query.status);
    if (!ORDER_FULFILMENT_STATUSES.includes(status)) {
      res.status(400);
      throw new Error('Invalid order status filter');
    }
    filter.fulfilmentStatus = status;
  }

  if (req.query.search) {
    const escaped = String(req.query.search).replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );
    filter.$or = [
      { orderNumber: { $regex: escaped, $options: 'i' } },
      { 'shippingAddress.fullName': { $regex: escaped, $options: 'i' } },
      { 'shippingAddress.email': { $regex: escaped, $options: 'i' } },
      { 'shippingAddress.phone': { $regex: escaped, $options: 'i' } },
    ];
  }

  const orders = await Order.find(filter)
    .populate('user', 'id name email')
    .sort({ createdAt: -1 });
  res.json(orders);
});

// @desc    Get real database-derived metrics for admin dashboard
// @route   GET /api/orders/admin/metrics
// @access  Private/Admin
const getAdminMetrics = asyncHandler(async (req, res) => {
  const config = getStoreConfig();
  const lowThreshold = config.inventory.lowStockThreshold;

  const [
    totalOrders,
    paidOrdersAgg,
    pendingOrders,
    activeProducts,
    totalCustomers,
    products,
    recentOrders,
  ] = await Promise.all([
    Order.countDocuments({}),
    Order.aggregate([
      { $match: { isPaid: true } },
      {
        $group: {
          _id: null,
          count: { $sum: 1 },
          revenuePaise: { $sum: '$totalPricePaise' },
        },
      },
    ]),
    Order.countDocuments({
      fulfilmentStatus: {
        $in: ['Pending Payment', 'Confirmed', 'Processing', 'Packed'],
      },
    }),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ isAdmin: false }),
    Product.find({}).select('name slug variants isActive'),
    Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const lowStockVariants = [];
  const outOfStockVariants = [];

  for (const product of products) {
    for (const v of product.variants || []) {
      if (!v.isActive) continue;
      const entry = {
        productId: product._id,
        productName: product.name,
        slug: product.slug,
        variantId: v._id,
        sku: v.sku,
        size: v.size,
        colorName: v.colorName,
        stock: v.stock,
      };
      if (v.stock === 0) {
        outOfStockVariants.push(entry);
      } else if (v.stock <= lowThreshold) {
        lowStockVariants.push(entry);
      }
    }
  }

  res.json({
    totalOrders,
    paidOrders: paidOrdersAgg[0]?.count || 0,
    revenuePaise: paidOrdersAgg[0]?.revenuePaise || 0,
    pendingOrders,
    activeProducts,
    totalCustomers,
    lowStockVariants,
    outOfStockVariants,
    recentOrders,
  });
});

export {
  addOrderItems,
  getMyOrders,
  getOrderById,
  cancelOrder,
  requestOrderReturn,
  updateOrderFulfilment,
  getOrders,
  getAdminMetrics,
};
