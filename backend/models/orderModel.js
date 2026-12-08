import mongoose from 'mongoose';
import {
  ORDER_FULFILMENT_STATUSES,
  PAYMENT_STATUSES,
} from '../config/storeConfig.js';

const orderItemSchema = mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'Product',
    },
    variantId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    slug: { type: String, default: '' },
    image: { type: String, required: true },
    size: { type: String, required: true },
    sizeSystem: { type: String, default: 'APPAREL' },
    colorName: { type: String, default: '' },
    colorHex: { type: String, default: '' },
    qty: {
      type: Number,
      required: true,
      min: 1,
    },
    unitPricePaise: {
      type: Number,
      required: true,
      min: 0,
    },
    lineTotalPaise: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const orderSchema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },
    orderNumber: {
      type: String,
      required: true,
      unique: true,
    },
    orderItems: {
      type: [orderItemSchema],
      required: true,
    },
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      email: { type: String, required: true },
      houseFlat: { type: String, required: true },
      streetArea: { type: String, required: true },
      landmark: { type: String, default: '' },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pinCode: { type: String, required: true },
      country: { type: String, required: true, default: 'India' },
    },
    paymentMethod: {
      type: String,
      required: true,
      enum: ['Razorpay', 'COD'],
      default: 'Razorpay',
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUSES,
      required: true,
      default: 'Pending',
    },
    fulfilmentStatus: {
      type: String,
      enum: ORDER_FULFILMENT_STATUSES,
      required: true,
      default: 'Pending Payment',
    },
    paymentResult: {
      id: { type: String },
      razorpayOrderId: { type: String },
      razorpayPaymentId: { type: String },
      razorpaySignature: { type: String },
      method: { type: String },
      status: { type: String },
      update_time: { type: String },
      email_address: { type: String },
    },
    shippingDetails: {
      courierName: { type: String, default: '' },
      trackingNumber: { type: String, default: '' },
      trackingUrl: { type: String, default: '' },
      shippedAt: { type: Date },
    },
    itemsPricePaise: {
      type: Number,
      required: true,
      default: 0,
    },
    shippingPricePaise: {
      type: Number,
      required: true,
      default: 0,
    },
    codFeePaise: {
      type: Number,
      required: true,
      default: 0,
    },
    discountPaise: {
      type: Number,
      required: true,
      default: 0,
    },
    totalPricePaise: {
      type: Number,
      required: true,
      default: 0,
    },
    currency: {
      type: String,
      required: true,
      default: 'INR',
      enum: ['INR'],
    },
    taxNote: {
      type: String,
      default: 'Inclusive of all applicable taxes',
    },
    stockDeducted: {
      type: Boolean,
      default: false,
    },
    stockRestored: {
      type: Boolean,
      default: false,
    },
    cancellationReason: {
      type: String,
      default: '',
    },
    returnReason: {
      type: String,
      default: '',
    },
    isPaid: {
      type: Boolean,
      required: true,
      default: false,
    },
    paidAt: {
      type: Date,
    },
    isDelivered: {
      type: Boolean,
      required: true,
      default: false,
    },
    deliveredAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ 'paymentResult.id': 1 });
orderSchema.index({ 'paymentResult.razorpayOrderId': 1 });

const Order = mongoose.model('Order', orderSchema);

export default Order;
