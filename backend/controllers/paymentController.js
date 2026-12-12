import mongoose from 'mongoose';
import { z } from 'zod';
import asyncHandler from '../middleware/asyncHandler.js';
import Order from '../models/orderModel.js';
import { getStoreConfig } from '../config/storeConfig.js';
import { logSecurityEvent } from '../utils/logger.js';
import {
  getRazorpayClient,
  isRazorpayConfigured,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from '../utils/razorpay.js';

// @desc    Get payment gateway public configuration
// @route   GET /api/payments/config
// @access  Public
const getPaymentConfig = asyncHandler(async (req, res) => {
  const storeConfig = getStoreConfig();
  res.json({
    razorpayConfigured: isRazorpayConfigured(),
    keyId: process.env.RAZORPAY_KEY_ID || '',
    codEnabled: storeConfig.payments.codEnabled,
    currency: 'INR',
  });
});

// @desc    Create a Razorpay order for an unpaid Swaggin order
// @route   POST /api/payments/razorpay/order
// @access  Private
const createRazorpayOrder = asyncHandler(async (req, res) => {
  const { orderId } = req.body;
  if (!orderId || !mongoose.Types.ObjectId.isValid(orderId)) {
    res.status(400);
    throw new Error('Invalid order ID');
  }
  const order = await Order.findById(orderId);

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (
    order.user.toString() !== req.user._id.toString() &&
    !req.user.isAdmin
  ) {
    res.status(403);
    throw new Error('Not authorized to pay for this order');
  }

  if (order.isPaid) {
    res.status(400);
    throw new Error('Order has already been paid');
  }

  if (order.fulfilmentStatus === 'Cancelled') {
    res.status(400);
    throw new Error('Cancelled orders cannot be paid');
  }

  // Reuse existing Razorpay order if already created for the same amount
  if (order.paymentResult?.razorpayOrderId) {
    return res.json({
      razorpayOrderId: order.paymentResult.razorpayOrderId,
      amount: order.totalPricePaise,
      currency: 'INR',
      keyId: process.env.RAZORPAY_KEY_ID,
      orderNumber: order.orderNumber,
    });
  }

  const client = getRazorpayClient();
  const rzpOrder = await client.orders.create({
    amount: order.totalPricePaise,
    currency: 'INR',
    receipt: order.orderNumber,
    notes: {
      swagginOrderId: order._id.toString(),
      orderNumber: order.orderNumber,
    },
  });

  order.paymentResult = {
    ...(order.paymentResult || {}),
    razorpayOrderId: rzpOrder.id,
    status: rzpOrder.status,
  };
  await order.save();

  res.status(201).json({
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    keyId: process.env.RAZORPAY_KEY_ID,
    orderNumber: order.orderNumber,
  });
});

// @desc    Verify Razorpay checkout payment signature, amount, currency & status
// @route   POST /api/payments/razorpay/verify
// @access  Private
const verifyRazorpayPayment = asyncHandler(async (req, res) => {
  const schema = z.object({
    orderId: z.string().min(1),
    razorpayOrderId: z.string().min(1),
    razorpayPaymentId: z.string().min(1),
    razorpaySignature: z.string().min(1),
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error('Missing required Razorpay verification parameters');
  }

  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } =
    parsed.data;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    res.status(400);
    throw new Error('Invalid order ID');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (
    order.user.toString() !== req.user._id.toString() &&
    !req.user.isAdmin
  ) {
    res.status(403);
    throw new Error('Not authorized to verify payment for this order');
  }

  // Idempotent return if this exact payment already settled this order
  if (
    order.isPaid &&
    order.paymentResult?.razorpayPaymentId === razorpayPaymentId
  ) {
    return res.json(order);
  }

  if (order.isPaid) {
    res.status(409);
    throw new Error('Order is already paid with a different transaction');
  }

  // Verify the Razorpay Order ID matches our persisted order record
  if (
    order.paymentResult?.razorpayOrderId &&
    order.paymentResult.razorpayOrderId !== razorpayOrderId
  ) {
    res.status(400);
    throw new Error('Razorpay order ID mismatch');
  }

  // Verify HMAC-SHA256 signature
  const isSignatureValid = verifyRazorpaySignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });

  if (!isSignatureValid) {
    logSecurityEvent('warn', 'payment.signature_invalid', {
      ip: req.ip,
      userId: req.user._id.toString(),
      orderId,
    });
    res.status(400);
    throw new Error('Invalid Razorpay payment signature');
  }

  // Prevent replay of the same payment ID across multiple orders
  const duplicate = await Order.findOne({
    'paymentResult.razorpayPaymentId': razorpayPaymentId,
    _id: { $ne: order._id },
  });
  if (duplicate) {
    logSecurityEvent('warn', 'payment.replay_attempt', {
      ip: req.ip,
      userId: req.user._id.toString(),
      orderId,
      razorpayPaymentId,
    });
    res.status(409);
    throw new Error('This Razorpay payment ID has already been applied');
  }

  // Fetch authoritative payment state from Razorpay when configured
  let fetchedMethod = 'razorpay';
  let fetchedStatus = 'captured';
  if (isRazorpayConfigured()) {
    const client = getRazorpayClient();
    const rzpPayment = await client.payments.fetch(razorpayPaymentId);

    if (Number(rzpPayment.amount) !== Number(order.totalPricePaise)) {
      res.status(400);
      throw new Error('Paid amount mismatch detected');
    }
    if (rzpPayment.currency !== 'INR') {
      res.status(400);
      throw new Error('Payment currency mismatch (expected INR)');
    }
    if (
      rzpPayment.status !== 'captured' &&
      rzpPayment.status !== 'authorized'
    ) {
      res.status(400);
      throw new Error(`Payment not completed (status: ${rzpPayment.status})`);
    }
    fetchedMethod = rzpPayment.method || 'razorpay';
    fetchedStatus = rzpPayment.status;
  }

  order.isPaid = true;
  order.paidAt = new Date();
  order.paymentStatus = 'Paid';
  if (order.fulfilmentStatus === 'Pending Payment') {
    order.fulfilmentStatus = 'Confirmed';
  }
  order.paymentResult = {
    id: razorpayPaymentId,
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    method: fetchedMethod,
    status: fetchedStatus,
    update_time: new Date().toISOString(),
    email_address: order.shippingAddress.email,
  };

  const updatedOrder = await order.save();
  res.json(updatedOrder);
});

// @desc    Record payment failure / cancellation so customer can retry
// @route   POST /api/payments/razorpay/failure
// @access  Private
const recordRazorpayFailure = asyncHandler(async (req, res) => {
  const schema = z.object({
    orderId: z.string().refine((id) => mongoose.Types.ObjectId.isValid(id), {
      message: 'Invalid order ID',
    }),
    reason: z.string().max(120).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400);
    throw new Error(parsed.error.errors.map((e) => e.message).join(', '));
  }
  const { orderId, reason } = parsed.data;
  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }

  if (!order.isPaid) {
    order.paymentStatus = 'Failed';
    order.paymentResult = {
      ...(order.paymentResult || {}),
      status: String(reason || 'cancelled_or_failed').slice(0, 120),
      update_time: new Date().toISOString(),
    };
    await order.save();
  }

  res.json({ message: 'Payment failure recorded', order });
});

// @desc    Razorpay Webhook handler (HMAC-verified, idempotent)
// @route   POST /api/payments/razorpay/webhook
// @access  Public (Razorpay Webhook Signature Verified)
const handleRazorpayWebhook = asyncHandler(async (req, res) => {
  const signature = req.headers['x-razorpay-signature'];
  const rawBody = req.rawBody;

  const isValid = verifyRazorpayWebhookSignature({
    rawBody,
    signature,
  });

  if (!isValid) {
    logSecurityEvent('warn', 'payment.webhook_invalid_signature', {
      ip: req.ip,
    });
    res.status(400);
    throw new Error('Invalid Razorpay webhook signature');
  }

  const event = req.body?.event;
  const paymentEntity = req.body?.payload?.payment?.entity;

  if (!paymentEntity?.order_id) {
    return res.status(200).json({ received: true });
  }

  const order = await Order.findOne({
    'paymentResult.razorpayOrderId': paymentEntity.order_id,
  });

  if (!order) {
    return res.status(200).json({ received: true });
  }

  if (event === 'payment.captured') {
    // Idempotency check
    if (order.isPaid) {
      return res.status(200).json({ received: true, alreadyPaid: true });
    }

    if (
      Number(paymentEntity.amount) === Number(order.totalPricePaise) &&
      paymentEntity.currency === 'INR'
    ) {
      order.isPaid = true;
      order.paidAt = new Date();
      order.paymentStatus = 'Paid';
      if (order.fulfilmentStatus === 'Pending Payment') {
        order.fulfilmentStatus = 'Confirmed';
      }
      order.paymentResult = {
        ...(order.paymentResult || {}),
        id: paymentEntity.id,
        razorpayPaymentId: paymentEntity.id,
        method: paymentEntity.method || 'razorpay',
        status: paymentEntity.status,
        update_time: new Date().toISOString(),
      };
      await order.save();
    }
  } else if (event === 'payment.failed' && !order.isPaid) {
    order.paymentStatus = 'Failed';
    order.paymentResult = {
      ...(order.paymentResult || {}),
      status: 'failed',
      update_time: new Date().toISOString(),
    };
    await order.save();
  }

  res.status(200).json({ received: true });
});

export {
  getPaymentConfig,
  createRazorpayOrder,
  verifyRazorpayPayment,
  recordRazorpayFailure,
  handleRazorpayWebhook,
};
