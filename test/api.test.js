const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');

const BASE_URL = 'http://127.0.0.1:3100';
let server;

async function waitForServer() {
  const timeout = Date.now() + 6000;
  while (Date.now() < timeout) {
    try {
      const res = await fetch(`${BASE_URL}/api/health`);
      if (res.ok) {
        return;
      }
    } catch {
      // retry
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error('Server did not start in time');
}

test.before(async () => {
  server = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, PORT: '3100' },
    stdio: 'ignore'
  });
  await waitForServer();
});

test.after(() => {
  if (server) {
    server.kill('SIGTERM');
  }
});

test('GET /api/products returns seeded products', async () => {
  const response = await fetch(`${BASE_URL}/api/products`);
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(Array.isArray(data), true);
  assert.ok(data.length >= 4);
});

test('cart add and checkout flow works', async () => {
  const add = await fetch(`${BASE_URL}/api/cart`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId: 1, quantity: 2 })
  });

  assert.equal(add.status, 201);
  const cart = await add.json();
  assert.equal(cart.itemCount, 2);

  const checkout = await fetch(`${BASE_URL}/api/checkout`, { method: 'POST' });
  assert.equal(checkout.status, 200);
  const order = await checkout.json();
  assert.equal(typeof order.orderId, 'string');
  assert.ok(order.totalCharged > 0);
});
