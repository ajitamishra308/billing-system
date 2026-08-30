const express = require('express');
const db = require('../db');

const router = express.Router();

function generateBillNo() {
  const last = db.prepare('SELECT bill_no FROM bills ORDER BY id DESC LIMIT 1').get();
  let nextNum = 1;
  if (last && last.bill_no) {
    const num = parseInt(last.bill_no.replace(/\D/g, ''), 10);
    if (!isNaN(num)) nextNum = num + 1;
  }
  const fy = new Date().getFullYear();
  return `INV-${fy}-${String(nextNum).padStart(4, '0')}`;
}

// GET all bills (list, for Billing/Sales Reports page)
router.get('/', (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  const total = db.prepare('SELECT COUNT(*) AS c FROM bills').get().c;

  const bills = db
    .prepare(
      `SELECT b.*, c.name AS customer_name, c.phone AS customer_phone
       FROM bills b
       JOIN customers c ON c.id = b.customer_id
       ORDER BY b.id DESC LIMIT ? OFFSET ?`
    )
    .all(Number(limit), offset);

  res.json({ bills, total, page: Number(page), limit: Number(limit) });
});

// GET single bill with items (invoice detail)
router.get('/:id', (req, res) => {
  const bill = db
    .prepare(
      `SELECT b.*, c.name AS customer_name, c.phone AS customer_phone, c.email AS customer_email
       FROM bills b JOIN customers c ON c.id = b.customer_id WHERE b.id = ?`
    )
    .get(req.params.id);

  if (!bill) return res.status(404).json({ error: 'Bill not found' });

  const items = db.prepare('SELECT * FROM bill_items WHERE bill_id = ?').all(bill.id);
  res.json({ ...bill, items });
});

// CREATE bill (generate invoice) - reduces stock, computes totals
router.post('/', (req, res) => {
  const { customer_id, items, discount = 0, tax_percent = 0, payment_mode = 'Cash' } = req.body;

  if (!customer_id || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'customer_id and at least one item are required' });
  }

  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(customer_id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  // Validate stock and compute subtotal
  let subtotal = 0;
  const resolvedItems = [];
  for (const item of items) {
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(item.product_id);
    if (!product) return res.status(404).json({ error: `Product ${item.product_id} not found` });
    if (product.stock < item.qty) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
    }
    const lineTotal = product.price * item.qty;
    subtotal += lineTotal;
    resolvedItems.push({
      product_id: product.id,
      product_name: product.name,
      qty: item.qty,
      price: product.price,
      total: lineTotal,
    });
  }

  const taxAmount = (subtotal - discount) * (Number(tax_percent) / 100);
  const total = subtotal - discount + taxAmount;
  const bill_no = generateBillNo();

  let billId;
  db.exec('BEGIN');
  try {
    const result = db
      .prepare(
        `INSERT INTO bills (bill_no, customer_id, subtotal, discount, tax, total, payment_mode, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'Paid')`
      )
      .run(bill_no, customer_id, subtotal, discount, taxAmount, total, payment_mode);

    billId = result.lastInsertRowid;

    const insertItem = db.prepare(
      `INSERT INTO bill_items (bill_id, product_id, product_name, qty, price, total)
       VALUES (?, ?, ?, ?, ?, ?)`
    );
    const updateStock = db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?');

    for (const item of resolvedItems) {
      insertItem.run(billId, item.product_id, item.product_name, item.qty, item.price, item.total);
      updateStock.run(item.qty, item.product_id);
    }

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    return res.status(500).json({ error: 'Failed to generate bill' });
  }
  const bill = db
    .prepare(
      `SELECT b.*, c.name AS customer_name, c.phone AS customer_phone, c.email AS customer_email
       FROM bills b JOIN customers c ON c.id = b.customer_id WHERE b.id = ?`
    )
    .get(billId);
  const savedItems = db.prepare('SELECT * FROM bill_items WHERE bill_id = ?').all(billId);

  res.status(201).json({ ...bill, items: savedItems });
});

module.exports = router;
