import test from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { createApp } from './index.js';

const tmpDb = path.join(os.tmpdir(), `onyx-test-${Date.now()}.db`);
const { app, db } = createApp(tmpDb);

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
  db.close();
  for (const suffix of ['', '-wal', '-shm']) {
    if (fs.existsSync(tmpDb + suffix)) fs.unlinkSync(tmpDb + suffix);
  }
});

test('GET /api/health returns ok and seeded product count', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.products, 6);
});

test('GET /api/products?featured=true returns the 3 weekly coffees in exact bag order', async () => {
  const res = await fetch(`${baseUrl}/api/products?featured=true`);
  assert.equal(res.status, 200);
  const items = await res.json();
  assert.equal(items.length, 3);
  assert.deepEqual(
    items.map((i) => i.bag_color),
    ['tan', 'espresso', 'sage']
  );
});

test('GET /api/products supports search and roast filtering', async () => {
  const res = await fetch(`${baseUrl}/api/products?roast=Light&q=Yirgacheffe`);
  assert.equal(res.status, 200);
  const items = await res.json();
  assert.equal(items.length, 1);
  assert.equal(items[0].slug, 'ethiopia-yirgacheffe');
});

test('GET /api/origins, /api/brew-guides, and /api/journal return seeded data', async () => {
  const [origins, guides, journal] = await Promise.all([
    fetch(`${baseUrl}/api/origins`).then((r) => r.json()),
    fetch(`${baseUrl}/api/brew-guides`).then((r) => r.json()),
    fetch(`${baseUrl}/api/journal`).then((r) => r.json()),
  ]);
  assert.ok(origins.length >= 4);
  assert.ok(guides.length >= 3);
  assert.ok(journal.length >= 3);
  assert.equal(guides[0].ratio, '1:16');
  assert.equal(guides[0].temp_c, 93);
  assert.equal(guides[0].water_g, 200);
});

test('POST /api/orders validates input and persists order with server-computed totals', async () => {
  const badRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerName: 'A', items: [] }),
  });
  assert.equal(badRes.status, 400);

  const okRes = await fetch(`${baseUrl}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Aria Chen',
      customerEmail: 'aria@example.com',
      shippingAddress: '412 Mercer Street, Suite 4B',
      city: 'Portland',
      postalCode: '97209',
      country: 'United States',
      notes: 'Leave by front desk',
      items: [
        { slug: 'ethiopia-yirgacheffe', grind: 'Pour-Over', quantity: 2 },
        { slug: 'colombia-pink-bourbon', grind: 'Whole Bean', quantity: 1 },
      ],
    }),
  });
  assert.equal(okRes.status, 201);
  const order = await okRes.json();
  assert.match(order.orderNumber, /^ONX-\d{6}$/);
  assert.equal(order.subtotalCents, 2200 * 2 + 2400);
  assert.equal(order.shippingCents, 0);
  assert.equal(order.totalCents, 6800);

  const fetchRes = await fetch(`${baseUrl}/api/orders/${order.orderNumber}`);
  assert.equal(fetchRes.status, 200);
  const fetched = await fetchRes.json();
  assert.equal(fetched.items.length, 2);
});

test('POST /api/newsletter validates and handles duplicates', async () => {
  const first = await fetch(`${baseUrl}/api/newsletter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'roastfan@example.com' }),
  });
  assert.equal(first.status, 201);

  const dup = await fetch(`${baseUrl}/api/newsletter`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'roastfan@example.com' }),
  });
  assert.equal(dup.status, 200);
});
