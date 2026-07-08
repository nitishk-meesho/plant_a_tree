import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import db from '../db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, '..', 'uploads', 'prescriptions');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf']);

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_TYPES.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, WEBP, or PDF files are allowed for prescriptions'));
    }
    cb(null, true);
  },
});

const router = Router();

function isCardExpired(expiry) {
  const match = /^(\d{2})\/(\d{2})$/.exec(expiry || '');
  if (!match) return true;
  const [, mm, yy] = match;
  const expDate = new Date(2000 + Number(yy), Number(mm), 1);
  return expDate <= new Date();
}

// Mock payment simulation. A fixed "test decline" card number mirrors
// common payment-gateway sandboxes so the decline path is reachable in demos.
const TEST_DECLINE_CARD = '4000000000000002';

function simulatePayment({ cardNumber, expiry, cvv }) {
  const digitsOnly = (cardNumber || '').replace(/\s+/g, '');
  if (!/^\d{16}$/.test(digitsOnly)) return { ok: false, reason: 'Card number must be 16 digits' };
  if (!/^\d{3,4}$/.test(cvv || '')) return { ok: false, reason: 'CVV must be 3 or 4 digits' };
  if (isCardExpired(expiry)) return { ok: false, reason: 'Card is expired or expiry is invalid' };
  if (digitsOnly === TEST_DECLINE_CARD) return { ok: false, reason: 'Payment declined by bank' };
  return { ok: true, last4: digitsOnly.slice(-4) };
}

router.post('/checkout', upload.single('prescription'), (req, res) => {
  try {
    const { customerName, address, cardNumber, expiry, cvv } = req.body;
    let items;
    try {
      items = JSON.parse(req.body.items || '[]');
    } catch {
      return res.status(400).json({ error: 'Invalid items payload' });
    }

    if (!customerName || !address) {
      return res.status(400).json({ error: 'Customer name and address are required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Re-derive line items and total from the DB — never trust client-supplied prices.
    const productIds = items.map((i) => i.productId);
    const placeholders = productIds.map(() => '?').join(',');
    const dbProducts = db
      .prepare(`SELECT * FROM products WHERE id IN (${placeholders})`)
      .all(...productIds);
    const productById = new Map(dbProducts.map((p) => [p.id, p]));

    let total = 0;
    const resolvedItems = [];
    let requiresPrescription = false;

    for (const item of items) {
      const product = productById.get(item.productId);
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({ error: 'Invalid cart item' });
      }
      if (product.requires_prescription) requiresPrescription = true;
      total += product.price * quantity;
      resolvedItems.push({ product, quantity });
    }

    if (requiresPrescription && !req.file) {
      return res.status(400).json({ error: 'A prescription upload is required for one or more items in your cart' });
    }

    const payment = simulatePayment({ cardNumber, expiry, cvv });
    if (!payment.ok) {
      return res.status(402).json({ error: payment.reason });
    }

    const insertOrder = db.prepare(`
      INSERT INTO orders (customer_name, address, total, payment_status, card_last4, prescription_file)
      VALUES (?, ?, ?, 'paid', ?, ?)
    `);
    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, name, price, quantity)
      VALUES (?, ?, ?, ?, ?)
    `);

    const createOrder = db.transaction(() => {
      const info = insertOrder.run(
        customerName,
        address,
        total,
        payment.last4,
        req.file ? req.file.filename : null
      );
      for (const { product, quantity } of resolvedItems) {
        insertItem.run(info.lastInsertRowid, product.id, product.name, product.price, quantity);
      }
      return info.lastInsertRowid;
    });

    const orderId = createOrder();
    const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(orderId);
    const orderItems = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(orderId);

    res.status(201).json({ order, items: orderItems });
  } catch (err) {
    if (err instanceof multer.MulterError || /prescriptions? are allowed/.test(err.message)) {
      return res.status(400).json({ error: err.message });
    }
    console.error(err);
    res.status(500).json({ error: 'Failed to process order' });
  }
});

router.get('/orders/:id', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(req.params.id);
  res.json({ order, items });
});

export default router;
