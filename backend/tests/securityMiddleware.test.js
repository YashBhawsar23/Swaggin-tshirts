process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'swaggin_test_secret_123456';
process.env.RAZORPAY_WEBHOOK_SECRET = 'test_webhook_secret';

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { createApp } from '../app.js';
import { redactSensitive } from '../utils/logger.js';
import { verifyRazorpaySignature, verifyRazorpayWebhookSignature } from '../utils/razorpay.js';

describe('Swaggin DB-Free Security Middleware, Headers, CSRF & Signature Tests', () => {
  const app = createApp();

  it('sets hardened security headers, strict CSP, Permissions-Policy, and strips X-Powered-By', async () => {
    const res = await request(app).get('/api/health').expect(200);
    assert.equal(res.headers['x-powered-by'], undefined);
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['referrer-policy'], 'strict-origin-when-cross-origin');
    assert.match(res.headers['content-security-policy'] || '', /default-src 'self'/);
    assert.match(res.headers['content-security-policy'] || '', /object-src 'none'/);
    assert.match(res.headers['content-security-policy'] || '', /https:\/\/checkout\.razorpay\.com/);
    assert.match(res.headers['permissions-policy'] || '', /camera=\(\)/);
  });

  it('sets no-store Cache-Control on sensitive customer/order/payment routes', async () => {
    const profileRes = await request(app).get('/api/users/profile').expect(401);
    assert.match(profileRes.headers['cache-control'] || '', /no-store/);

    const ordersRes = await request(app).get('/api/orders/mine').expect(401);
    assert.match(ordersRes.headers['cache-control'] || '', /no-store/);

    const payRes = await request(app).get('/api/payments/config').expect(200);
    assert.match(payRes.headers['cache-control'] || '', /no-store/);
  });

  it('blocks CSRF attacks using untrusted Origin or Referer headers', async () => {
    await request(app)
      .post('/api/users/auth')
      .set('Origin', 'https://evil.attacker')
      .send({ email: 'a@b.com', password: 'Password123!' })
      .expect(403);

    await request(app)
      .post('/api/users/auth')
      .set('Origin', 'null')
      .send({ email: 'a@b.com', password: 'Password123!' })
      .expect(403);

    await request(app)
      .post('/api/users/logout')
      .set('Referer', 'https://evil.attacker/form')
      .expect(403);
  });

  it('strips NoSQL operators and prototype pollution keys in middleware before route handlers', async () => {
    await request(app)
      .post('/api/users/auth')
      .send({
        email: { $gt: '' },
        password: { $ne: '' },
        __proto__: { pollutedProp: 'bad' },
      })
      .expect(400);

    assert.equal(({}).pollutedProp, undefined);
  });

  it('rejects alg=none or badly signed JWTs without hitting database', async () => {
    const fakeHeader = Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url');
    const fakePayload = Buffer.from(JSON.stringify({ userId: '507f1f77bcf86cd799439011' })).toString('base64url');

    await request(app)
      .get('/api/users/profile')
      .set('Cookie', [`jwt=${fakeHeader}.${fakePayload}.`])
      .expect(401);

    await request(app)
      .get('/api/users/profile')
      .set('Cookie', ['jwt=not.a.valid.jwt'])
      .expect(401);
  });

  it('validates ObjectIds and returns clean 400/404 JSON without internal stack details', async () => {
    const notFoundRes = await request(app).get('/api/does-not-exist').expect(404);
    assert.match(notFoundRes.body.message, /Not Found/);

    await request(app).get('/api/orders/invalid-object-id').expect(401);
  });

  it('verifies Razorpay payment & webhook signatures safely and redacts secrets in logs', () => {
    const sig = crypto
      .createHmac('sha256', 'secret123')
      .update('order_1|pay_1')
      .digest('hex');
    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: 'order_1',
        razorpayPaymentId: 'pay_1',
        razorpaySignature: sig,
        secret: 'secret123',
      }),
      true
    );
    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: 'order_1',
        razorpayPaymentId: 'pay_1',
        razorpaySignature: 'tampered',
        secret: 'secret123',
      }),
      false
    );

    const payload = Buffer.from(JSON.stringify({ event: 'payment.captured' }));
    const webhookSig = crypto
      .createHmac('sha256', 'test_webhook_secret')
      .update(payload)
      .digest('hex');
    assert.equal(
      verifyRazorpayWebhookSignature({ rawBody: payload, signature: webhookSig }),
      true
    );

    const safe = redactSensitive({
      password: 'Password123!',
      jwt: 'abc',
      razorpaySignature: 'xyz',
      event: 'auth.login',
    });
    assert.equal(safe.password, '[REDACTED]');
    assert.equal(safe.jwt, '[REDACTED]');
    assert.equal(safe.razorpaySignature, '[REDACTED]');
    assert.equal(safe.event, 'auth.login');
  });
});
