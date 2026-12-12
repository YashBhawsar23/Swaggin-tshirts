process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'swaggin_test_secret_123456';
process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret';

import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app.js';
import User from '../models/userModel.js';
import Category from '../models/categoryModel.js';
import Product from '../models/productModel.js';
import Order from '../models/orderModel.js';
import { verifyRazorpaySignature } from '../utils/razorpay.js';
import { redactSensitive } from '../utils/logger.js';

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/swaggin_test';

let app;
let adminAgent;
let userAAgent;
let userBAgent;
let activeCategory;
let testProduct;
let testOrderId;

describe('Swaggin Backend Security, Inventory & Payment Tests', () => {
  before(async () => {
    await mongoose.connect(TEST_MONGO_URI);
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
    ]);

    app = createApp();
    adminAgent = request.agent(app);
    userAAgent = request.agent(app);
    userBAgent = request.agent(app);

    await User.create({
      name: 'Admin Tester',
      email: 'admin@swaggin.test',
      password: 'Password123!',
      isAdmin: true,
    });

    await adminAgent
      .post('/api/users/auth')
      .send({ email: 'admin@swaggin.test', password: 'Password123!' })
      .expect(200);

    await userAAgent
      .post('/api/users')
      .send({
        name: 'Customer A',
        email: 'customera@swaggin.test',
        password: 'Password123!',
        phone: '9876543210',
      })
      .expect(201);

    await userBAgent
      .post('/api/users')
      .send({
        name: 'Customer B',
        email: 'customerb@swaggin.test',
        password: 'Password123!',
        phone: '9876543211',
      })
      .expect(201);
  });

  after(async () => {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
    ]);
    await mongoose.disconnect();
  });

  it('rejects unauthenticated profile access and blocks non-admin from user list', async () => {
    await request(app).get('/api/users/profile').expect(401);
    await userAAgent.get('/api/users').expect(403);
    const res = await adminAgent.get('/api/users').expect(200);
    assert.equal(Array.isArray(res.body), true);
    assert.equal(res.body[0].password, undefined);
  });

  it('manages categories & hides inactive categories/products from storefront', async () => {
    const activeCatRes = await adminAgent
      .post('/api/categories')
      .send({
        name: 'Oversized T-shirts',
        slug: 'oversized-t-shirts',
        productType: 'apparel',
        isActive: true,
      })
      .expect(201);
    activeCategory = activeCatRes.body;

    await adminAgent
      .post('/api/categories')
      .send({
        name: 'Sneakers',
        slug: 'sneakers',
        productType: 'footwear',
        isActive: false,
      })
      .expect(201);

    const publicCats = await request(app).get('/api/categories').expect(200);
    assert.equal(publicCats.body.length, 1);
    assert.equal(publicCats.body[0].slug, 'oversized-t-shirts');
  });

  it('creates product with variants and rejects duplicate SKU/size combo', async () => {
    const prodRes = await adminAgent
      .post('/api/products')
      .send({
        name: 'Test Midnight Tee',
        slug: 'test-midnight-tee',
        category: activeCategory._id,
        productType: 'apparel',
        description: 'Heavyweight oversized tee for automated testing.',
        images: [
          {
            url: '/images/products/midnight-oversized-tee-front.svg',
            alt: 'Front view',
            isPrimary: true,
          },
        ],
        sellingPricePaise: 149900,
        mrpPaise: 199900,
        variants: [
          {
            sku: 'TST-BLK-M',
            size: 'M',
            sizeSystem: 'APPAREL',
            colorName: 'Jet Black',
            colorHex: '#181818',
            stock: 3,
          },
          {
            sku: 'TST-BLK-L',
            size: 'L',
            sizeSystem: 'APPAREL',
            colorName: 'Jet Black',
            colorHex: '#181818',
            stock: 0,
          },
        ],
      })
      .expect(201);
    testProduct = prodRes.body;

    // Duplicate SKU should fail validation
    await adminAgent
      .post('/api/products')
      .send({
        name: 'Duplicate Variant Tee',
        category: activeCategory._id,
        productType: 'apparel',
        description: 'Should fail validation.',
        images: [{ url: '/images/products/midnight-oversized-tee-front.svg' }],
        sellingPricePaise: 129900,
        variants: [
          { sku: 'DUP-1', size: 'M', sizeSystem: 'APPAREL', stock: 5 },
          { sku: 'DUP-1', size: 'L', sizeSystem: 'APPAREL', stock: 5 },
        ],
      })
      .expect(400);
  });

  it('enforces server-side INR pricing, atomic stock deduction, and order ownership', async () => {
    const validAddress = {
      fullName: 'Customer A',
      phone: '9876543210',
      email: 'customera@swaggin.test',
      houseFlat: '12B',
      streetArea: 'MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      country: 'India',
    };

    // Attempt price manipulation (sending bogus price: 1) -> server ignores it
    const orderRes = await userAAgent
      .post('/api/orders')
      .send({
        orderItems: [
          {
            productId: testProduct._id,
            variantId: testProduct.variants[0]._id,
            qty: 2,
            unitPricePaise: 100, // tampered client field
          },
        ],
        shippingAddress: validAddress,
        paymentMethod: 'Razorpay',
        totalPricePaise: 100, // tampered client total
      })
      .expect(201);

    testOrderId = orderRes.body._id;
    assert.equal(orderRes.body.itemsPricePaise, 299800);
    assert.equal(orderRes.body.shippingPricePaise, 0); // > ₹999 free shipping
    assert.equal(orderRes.body.totalPricePaise, 299800);

    // Stock should now be 1 (3 - 2)
    const afterOrderProd = await request(app)
      .get(`/api/products/${testProduct._id}`)
      .expect(200);
    assert.equal(afterOrderProd.body.variants[0].stock, 1);

    // Ordering qty 2 when only 1 left must fail with 409 Conflict
    await userBAgent
      .post('/api/orders')
      .send({
        orderItems: [
          {
            productId: testProduct._id,
            variantId: testProduct.variants[0]._id,
            qty: 2,
          },
        ],
        shippingAddress: validAddress,
        paymentMethod: 'Razorpay',
      })
      .expect(409);

    // Customer B cannot read Customer A's order
    await userBAgent.get(`/api/orders/${testOrderId}`).expect(403);
    // Customer A can read own order
    await userAAgent.get(`/api/orders/${testOrderId}`).expect(200);
  });

  it('verifies Razorpay signatures and handles webhook idempotently', async () => {
    const secret = 'rzp_test_secret';
    const rzpOrderId = 'order_Test123';
    const rzpPaymentId = 'pay_Test456';
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${rzpOrderId}|${rzpPaymentId}`)
      .digest('hex');

    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: validSig,
        secret,
      }),
      true
    );

    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPaymentId,
        razorpaySignature: 'tampered_sig',
        secret,
      }),
      false
    );

    // Attach razorpayOrderId to testOrder
    await Order.updateOne(
      { _id: testOrderId },
      { $set: { 'paymentResult.razorpayOrderId': rzpOrderId } }
    );

    const webhookPayload = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: rzpPaymentId,
            order_id: rzpOrderId,
            amount: 299800,
            currency: 'INR',
            method: 'upi',
            status: 'captured',
          },
        },
      },
    });

    // Reject invalid webhook signature
    await request(app)
      .post('/api/payments/razorpay/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', 'bad_sig')
      .send(webhookPayload)
      .expect(400);

    const validWebhookSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(webhookPayload)
      .digest('hex');

    // First valid webhook marks paid
    await request(app)
      .post('/api/payments/razorpay/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validWebhookSig)
      .send(webhookPayload)
      .expect(200);

    const paidOrder = await Order.findById(testOrderId);
    assert.equal(paidOrder.isPaid, true);
    assert.equal(paidOrder.fulfilmentStatus, 'Confirmed');

    // Second duplicate webhook is idempotent
    const dupRes = await request(app)
      .post('/api/payments/razorpay/webhook')
      .set('Content-Type', 'application/json')
      .set('x-razorpay-signature', validWebhookSig)
      .send(webhookPayload)
      .expect(200);
    assert.equal(dupRes.body.alreadyPaid, true);
  });

  it('restores variant stock when eligible order is cancelled', async () => {
    await userAAgent
      .put(`/api/orders/${testOrderId}/cancel`)
      .send({ reason: 'Changed mind' })
      .expect(200);

    const restoredProd = await request(app)
      .get(`/api/products/${testProduct._id}`)
      .expect(200);
    assert.equal(restoredProd.body.variants[0].stock, 3);
  });

  it('blocks unauthenticated uploads and rejects spoofed image content', async () => {
    await request(app)
      .post('/api/upload')
      .attach('image', Buffer.from('not-an-image'), 'fake.jpg')
      .expect(401);

    await adminAgent
      .post('/api/upload')
      .attach('image', Buffer.from('not-an-image-content'), {
        filename: 'spoofed.jpg',
        contentType: 'image/jpeg',
      })
      .expect(400);
  });

  it('sets security headers, no-store cache control, and hides x-powered-by', async () => {
    const healthRes = await request(app).get('/api/health').expect(200);
    assert.equal(healthRes.headers['x-powered-by'], undefined);
    assert.equal(healthRes.headers['x-content-type-options'], 'nosniff');
    assert.match(
      healthRes.headers['content-security-policy'] || '',
      /object-src 'none'/
    );
    assert.match(
      healthRes.headers['permissions-policy'] || '',
      /camera=\(\)/
    );

    const profileRes = await userAAgent.get('/api/users/profile').expect(200);
    assert.match(profileRes.headers['cache-control'] || '', /no-store/);
  });

  it('rejects alg=none/forged JWTs, weak passwords, and admin self-demotion', async () => {
    const fakeHeader = Buffer.from(
      JSON.stringify({ alg: 'none', typ: 'JWT' })
    ).toString('base64url');
    const fakePayload = Buffer.from(
      JSON.stringify({ userId: new mongoose.Types.ObjectId().toString() })
    ).toString('base64url');
    await request(app)
      .get('/api/users/profile')
      .set('Cookie', [`jwt=${fakeHeader}.${fakePayload}.`])
      .expect(401);

    const badSecretToken = jwt.sign(
      { userId: new mongoose.Types.ObjectId().toString() },
      'wrong_secret',
      { algorithm: 'HS256' }
    );
    await request(app)
      .get('/api/users/profile')
      .set('Cookie', [`jwt=${badSecretToken}`])
      .expect(401);

    await request(app)
      .post('/api/users')
      .send({
        name: 'Weak User',
        email: 'weak@swaggin.test',
        password: 'password', // missing digit
      })
      .expect(400);

    const adminUser = await User.findOne({ email: 'admin@swaggin.test' });
    await adminAgent
      .put(`/api/users/${adminUser._id}`)
      .send({ isAdmin: false })
      .expect(400);
  });

  it('blocks CSRF cross-origin requests, NoSQL operators, and inactive category queries', async () => {
    await userAAgent
      .post('/api/users/logout')
      .set('Origin', 'https://evil.example')
      .expect(403);

    await userAAgent
      .post('/api/users/logout')
      .set('Referer', 'https://evil.example/csrf.html')
      .expect(403);

    await request(app)
      .post('/api/users/auth')
      .send({
        email: { $gt: '' },
        password: { $ne: '' },
        __proto__: { polluted: true },
      })
      .expect(400);
    assert.equal(({}).polluted, undefined);

    const inactiveCat = await Category.findOne({ slug: 'sneakers' });
    const hiddenProdsRes = await request(app)
      .get(`/api/products?category=${inactiveCat._id}`)
      .expect(200);
    assert.equal(hiddenProdsRes.body.products.length, 0);
  });

  it('rejects duplicate SKU qty bypass, bad trackingUrl/image schemes, and invalid ObjectIds', async () => {
    const validAddress = {
      fullName: 'Customer A',
      phone: '9876543210',
      email: 'customera@swaggin.test',
      houseFlat: '12B',
      streetArea: 'MG Road',
      city: 'Bengaluru',
      state: 'Karnataka',
      pinCode: '560001',
      country: 'India',
    };

    // Split same variant into 2 lines summing > 20 -> rejected
    await userAAgent
      .post('/api/orders')
      .send({
        orderItems: [
          {
            productId: testProduct._id,
            variantId: testProduct.variants[0]._id,
            qty: 12,
          },
          {
            productId: testProduct._id,
            variantId: testProduct.variants[0]._id,
            qty: 10,
          },
        ],
        shippingAddress: validAddress,
        paymentMethod: 'Razorpay',
      })
      .expect(400);

    // Unsafe javascript: URL in trackingUrl or product image
    await adminAgent
      .put(`/api/orders/${testOrderId}/fulfilment`)
      .send({
        fulfilmentStatus: 'Shipped',
        trackingUrl: 'javascript:alert(1)',
      })
      .expect(400);

    await adminAgent
      .put(`/api/products/${testProduct._id}`)
      .send({
        images: [{ url: 'javascript:alert(1)' }],
      })
      .expect(400);

    // Invalid ObjectIds handled cleanly with 400 (not 500 CastError)
    await userAAgent
      .post('/api/payments/razorpay/order')
      .send({ orderId: 'not-an-objectid' })
      .expect(400);
    await userAAgent.delete('/api/users/wishlist/not-an-objectid').expect(400);
    await userAAgent
      .put('/api/users/addresses/not-an-objectid')
      .send({ city: 'Pune' })
      .expect(400);
    await request(app).get('/api/missing-endpoint').expect(404);
  });

  it('redacts passwords, JWTs, cookies, and payment secrets in structured logs', () => {
    const redacted = redactSensitive({
      email: 'user@swaggin.test',
      password: 'Password123!',
      jwt: 'header.payload.sig',
      razorpaySignature: 'hex_sig',
      nested: { cookie: 'jwt=secret', token: 'abc' },
    });
    assert.equal(redacted.email, 'user@swaggin.test');
    assert.equal(redacted.password, '[REDACTED]');
    assert.equal(redacted.jwt, '[REDACTED]');
    assert.equal(redacted.razorpaySignature, '[REDACTED]');
    assert.equal(redacted.nested.cookie, '[REDACTED]');
    assert.equal(redacted.nested.token, '[REDACTED]');
  });
});
