const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const products = [
  {
    id: 1,
    name: 'Nebula Headphones',
    description: 'Spatial audio headset with adaptive noise cancellation.',
    price: 149.99,
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    category: 'Audio',
    stock: 22
  },
  {
    id: 2,
    name: 'Photon Smartwatch',
    description: 'Premium smartwatch with health metrics and LTE.',
    price: 219.0,
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    category: 'Wearables',
    stock: 17
  },
  {
    id: 3,
    name: 'Aero Sneakers',
    description: 'Lightweight urban sneakers engineered for all-day comfort.',
    price: 95.5,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    category: 'Fashion',
    stock: 40
  },
  {
    id: 4,
    name: 'Luma Desk Lamp',
    description: 'Voice-controlled lamp with dynamic ambient scenes.',
    price: 59.99,
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    category: 'Home',
    stock: 29
  }
];

const cart = new Map();

function getCartSnapshot() {
  const items = [...cart.values()].map((entry) => ({
    productId: entry.product.id,
    name: entry.product.name,
    price: entry.product.price,
    quantity: entry.quantity,
    subtotal: Number((entry.product.price * entry.quantity).toFixed(2))
  }));

  const total = Number(items.reduce((sum, item) => sum + item.subtotal, 0).toFixed(2));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, total, itemCount };
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'ecommerce-api' });
});

app.get('/api/products', (req, res) => {
  const query = (req.query.q || '').toString().toLowerCase().trim();
  if (!query) {
    return res.json(products);
  }

  const filtered = products.filter((product) => {
    return (
      product.name.toLowerCase().includes(query) ||
      product.description.toLowerCase().includes(query) ||
      product.category.toLowerCase().includes(query)
    );
  });

  return res.json(filtered);
});

app.get('/api/products/:id', (req, res) => {
  const id = Number(req.params.id);
  const product = products.find((item) => item.id === id);

  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  return res.json(product);
});

app.get('/api/cart', (_req, res) => {
  res.json(getCartSnapshot());
});

app.post('/api/cart', (req, res) => {
  const productId = Number(req.body.productId);
  const quantity = Number(req.body.quantity || 1);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Valid productId is required' });
  }

  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be a positive integer' });
  }

  const product = products.find((item) => item.id === productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const existing = cart.get(productId);
  const newQuantity = (existing?.quantity || 0) + quantity;

  if (newQuantity > product.stock) {
    return res.status(409).json({ error: 'Requested quantity exceeds available stock' });
  }

  cart.set(productId, { product, quantity: newQuantity });

  return res.status(201).json(getCartSnapshot());
});

app.patch('/api/cart/:productId', (req, res) => {
  const productId = Number(req.params.productId);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ error: 'Quantity must be an integer >= 0' });
  }

  const existing = cart.get(productId);
  if (!existing) {
    return res.status(404).json({ error: 'Item not found in cart' });
  }

  if (quantity === 0) {
    cart.delete(productId);
    return res.json(getCartSnapshot());
  }

  if (quantity > existing.product.stock) {
    return res.status(409).json({ error: 'Requested quantity exceeds available stock' });
  }

  cart.set(productId, { ...existing, quantity });
  return res.json(getCartSnapshot());
});

app.delete('/api/cart/:productId', (req, res) => {
  const productId = Number(req.params.productId);
  cart.delete(productId);
  return res.status(204).send();
});

app.post('/api/checkout', (_req, res) => {
  const current = getCartSnapshot();
  if (!current.items.length) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  cart.clear();
  return res.json({
    message: 'Checkout successful',
    totalCharged: current.total,
    orderId: `ORD-${Date.now()}`
  });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
