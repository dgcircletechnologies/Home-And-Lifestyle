const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');

test('customer cancellation, admin refund and item returns use guarded live HTTP and database state', { skip: !process.env.TEST_DATABASE_URL }, async t => {
  const database = new URL(process.env.TEST_DATABASE_URL);
  assert.match(database.pathname, /^\/orderflow_test_/);
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
  process.env.CORS_ORIGINS = 'http://localhost:3100';
  process.env.FRONTEND_URL = 'http://localhost:3100';
  const { createApp } = require('../dist/src/bootstrap.js');
  const { PrismaService } = require('../dist/src/prisma.service.js');
  const { AuthService } = require('../dist/src/auth/auth.service.js');
  const app = await createApp();
  await app.listen(0, '127.0.0.1');
  t.after(() => app.close());
  const db = app.get(PrismaService);
  const customer = await db.customer.create({ data: { name: 'Return Customer' } });
  const user = await db.user.create({ data: { email: `orderflow-${randomUUID()}@example.test`, name: 'Return Customer', passwordHash: 'test', role: 'CUSTOMER', emailVerifiedAt: new Date(), customerId: customer.id } });
  const otherCustomer = await db.customer.create({ data: { name: 'Other Customer' } });
  const otherUser = await db.user.create({ data: { email: `other-${randomUUID()}@example.test`, name: 'Other Customer', passwordHash: 'test', role: 'CUSTOMER', emailVerifiedAt: new Date(), customerId: otherCustomer.id } });
  let actor = user, role = 'CUSTOMER';
  app.get(AuthService).resolve = async () => ({ id: actor.id, email: actor.email, name: actor.name, role });
  const category = await db.category.create({ data: { name: 'Decor', slug: `decor-${randomUUID()}` } });
  const product = await db.product.create({ data: { name: 'Vase', slug: `vase-${randomUUID()}`, description: 'A vase', status: 'PUBLISHED', categories: { create: { categoryId: category.id } } } });
  const variant = await db.productVariant.create({ data: { productId: product.id, sku: `SKU-${randomUUID()}`, pricePaise: 10000, stockQuantity: 3, optionCombinationKey: '[]', attributes: [] } });
  const address = { recipient: 'Return Customer', phone: '9876543210', line1: 'Market Road', city: 'Pune', state: 'Maharashtra', pinCode: '411001', countryCode: 'IN' };
  async function makeOrder(status, options = {}) {
    return db.order.create({ data: {
      orderNumber: `TEST-${randomUUID()}`, checkoutKey: randomUUID(), customerId: customer.id, email: user.email,
      deliveryAddress: address, billingAddress: address, status, subtotalPaise: 20000, discountPaise: 2000,
      shippingPaise: 0, giftFeePaise: 0, totalPaise: 18000, deliveredAt: options.deliveredAt,
      lines: { create: [{ productIdSnapshot: product.id, variantIdSnapshot: variant.id, variantId: variant.id, productName: product.name, variantName: variant.sku, sku: variant.sku, quantity: 2, unitPricePaise: 10000, discountPaise: 2000, totalPaise: 18000, discountsSnapshot: { couponPaise: 2000 }, optionsSnapshot: {} }] },
      ...(options.paid ? { payments: { create: [{ provider: 'RAZORPAY', providerAccount: 'test', idempotencyKey: randomUUID(), amountPaise: 18000, status: 'SUCCEEDED', currency: 'INR' }] } } : {}),
    }, include: { lines: true } });
  }
  const base = await app.getUrl();
  async function call(path, method = 'GET', body) {
    const response = await fetch(`${base}/api/${path}`, { method, headers: { Origin: 'http://localhost:3100', 'X-CSRF-Protection': '1', Authorization: 'Bearer test', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: response.status, body: await response.json() };
  }
  const cancel = await makeOrder('NEW', { paid: true });
  actor = otherUser;
  assert.equal((await call(`orders/${cancel.id}/cancel`, 'POST', { reason: 'CHANGED_MY_MIND' })).status, 404);
  actor = user;
  assert.equal((await call(`orders/${cancel.id}`, 'GET')).body.canCancel, true);
  const cancelled = await call(`orders/${cancel.id}/cancel`, 'POST', { reason: 'CHANGED_MY_MIND' });
  assert.equal(cancelled.status, 201, JSON.stringify(cancelled.body));
  assert.equal(cancelled.body.refundStatus, 'PENDING');
  assert.equal(cancelled.body.refundAmountPaise, 18000);
  assert.equal((await db.productVariant.findUniqueOrThrow({ where: { id: variant.id } })).stockQuantity, 5);
  assert.equal((await call(`orders/${cancel.id}/cancel`, 'POST', { reason: 'CHANGED_MY_MIND' })).status, 400);
  assert.equal((await db.productVariant.findUniqueOrThrow({ where: { id: variant.id } })).stockQuantity, 5);
  role = 'ADMIN';
  const processed = await call(`admin/orders/${cancel.id}/refund`, 'PATCH', { refundReference: 'UTR-TEST-123' });
  assert.equal(processed.status, 200, JSON.stringify(processed.body));
  assert.equal(processed.body.refundStatus, 'PROCESSED');
  assert.equal(await db.refund.count({ where: { payment: { orderId: cancel.id }, status: 'SUCCEEDED' } }), 1);
  assert.equal((await db.paymentAttempt.findFirstOrThrow({ where: { orderId: cancel.id } })).status, 'REFUNDED');
  role = 'CUSTOMER';
  assert.equal((await call(`orders/${cancel.id}`)).body.refundReference, 'UTR-TEST-123');
  const shipped = await makeOrder('SHIPPED', { paid: true });
  assert.equal((await call(`orders/${shipped.id}/cancel`, 'POST', { reason: 'CHANGED_MY_MIND' })).status, 400);
  const adminCancelled = await makeOrder('PROCESSING', { paid: true });
  role = 'ADMIN';
  const noRestock = await call(`admin/orders/${adminCancelled.id}/cancel`, 'POST', { reason: 'Customer contacted support', restockItems: false });
  assert.equal(noRestock.status, 201, JSON.stringify(noRestock.body));
  assert.equal(noRestock.body.stockRestocked, false);
  assert.equal((await db.productVariant.findUniqueOrThrow({ where: { id: variant.id } })).stockQuantity, 5);
  role = 'CUSTOMER';
  const delivered = await makeOrder('DELIVERED', { paid: true, deliveredAt: new Date() });
  const eligibility = await call(`orders/${delivered.id}/returns`);
  assert.equal(eligibility.status, 200);
  assert.equal(eligibility.body.eligible, true);
  const first = await call(`orders/${delivered.id}/returns`, 'POST', { items: [{ orderItemId: delivered.lines[0].id, quantity: 1 }], reason: 'NOT_AS_EXPECTED', preferredResolution: 'REFUND' });
  assert.equal(first.status, 201, JSON.stringify(first.body));
  assert.equal(first.body.refundAmountPaise, 9000);
  assert.equal((await call(`orders/${delivered.id}/returns`, 'POST', { items: [{ orderItemId: delivered.lines[0].id, quantity: 2 }], reason: 'NOT_AS_EXPECTED', preferredResolution: 'REFUND' })).status, 400);
  actor = otherUser;
  assert.equal((await call(`orders/${delivered.id}/returns`, 'POST', { items: [{ orderItemId: delivered.lines[0].id, quantity: 1 }], reason: 'DEFECTIVE' })).status, 404);
  assert.equal((await call(`returns/${first.body.id}/cancel`, 'POST')).status, 404);
  actor = user; role = 'ADMIN';
  for (const body of [{ status: 'APPROVED' }, { status: 'PICKUP_SCHEDULED', pickupDate: new Date().toISOString() }, { status: 'ITEM_RECEIVED' }, { status: 'COMPLETED', refundReference: 'UTR-RETURN-1' }]) {
    const result = await call(`admin/returns/${first.body.id}/status`, 'PATCH', body);
    assert.equal(result.status, 200, JSON.stringify(result.body));
  }
  assert.equal((await db.productVariant.findUniqueOrThrow({ where: { id: variant.id } })).stockQuantity, 5);
  role = 'CUSTOMER';
  assert.equal((await call(`orders/${delivered.id}/returns`)).body.returns[0].status, 'COMPLETED');
  const second = await call(`orders/${delivered.id}/returns`, 'POST', { items: [{ orderItemId: delivered.lines[0].id, quantity: 1 }], reason: 'DEFECTIVE', preferredResolution: 'REPLACEMENT' });
  assert.equal(second.status, 201, JSON.stringify(second.body));
  const withdrawn = await call(`returns/${second.body.id}/cancel`, 'POST');
  assert.equal(withdrawn.status, 201, JSON.stringify(withdrawn.body));
  assert.equal(withdrawn.body.status, 'CANCELLED');
  const third = await call(`orders/${delivered.id}/returns`, 'POST', { items: [{ orderItemId: delivered.lines[0].id, quantity: 1 }], reason: 'DEFECTIVE', preferredResolution: 'REFUND' });
  assert.equal(third.status, 201, JSON.stringify(third.body));
  role = 'ADMIN';
  assert.equal((await call(`admin/returns/${third.body.id}/status`, 'PATCH', { status: 'APPROVED' })).status, 200);
  assert.equal((await call(`admin/returns/${third.body.id}/status`, 'PATCH', { status: 'ITEM_RECEIVED', restockItems: true })).status, 200);
  assert.equal((await db.productVariant.findUniqueOrThrow({ where: { id: variant.id } })).stockQuantity, 6);
  role = 'CUSTOMER';
  const expired = await makeOrder('DELIVERED', { paid: true, deliveredAt: new Date(Date.now() - 9 * 86400000) });
  assert.equal((await call(`orders/${expired.id}/returns`, 'POST', { items: [{ orderItemId: expired.lines[0].id, quantity: 1 }], reason: 'OTHER', description: 'No longer needed' })).status, 400);
});
