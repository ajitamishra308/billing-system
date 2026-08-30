const express = require('express');
const db = require('../db');

const router = express.Router();

// GET all customers (with search + pagination + total spent)
router.get('/', (req, res) => {
  const { search = '', page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);
  const searchTerm = `%${search}%`;

  const total = db
    .prepare('SELECT COUNT(*) AS c FROM customers WHERE name LIKE ? OR phone LIKE ? OR code LIKE ?')
    .get(searchTerm, searchTerm, searchTerm).c;

  const customers = db
    .prepare(
      `SELECT c.*,
        COALESCE((SELECT SUM(b.total) FROM bills b WHERE b.customer_id = c.id), 0) AS total_spent
       FROM customers c
       WHERE c.name LIKE ? OR c.phone LIKE ? OR c.code LIKE ?
       ORDER BY c.id DESC LIMIT ? OFFSET ?`
    )
    .all(searchTerm, searchTerm, searchTerm, Number(limit), offset);

  res.json({ customers, total, page: Number(page), limit: Number(limit) });
});

// GET single customer
router.get('/:id', (req, res) => {
  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  res.json(customer);
});

// CREATE customer
router.post('/', (req, res) => {
  const { name, phone, email } = req.body;
  if (!name || !phone) {
    return res.status(400).json({ error: 'name and phone are required' });
  }

  const lastCustomer = db.prepare('SELECT code FROM customers ORDER BY id DESC LIMIT 1').get();
  let nextNum = 1;
  if (lastCustomer && lastCustomer.code) {
    const num = parseInt(lastCustomer.code.replace(/\D/g, ''), 10);
    if (!isNaN(num)) nextNum = num + 1;
  }
  const code = `C${String(nextNum).padStart(3, '0')}`;

  const result = db
    .prepare('INSERT INTO customers (code, name, phone, email) VALUES (?, ?, ?, ?)')
    .run(code, name, phone, email || null);

  const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(customer);
});

// UPDATE customer
router.put('/:id', (req, res) => {
  const { name, phone, email } = req.body;
  const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Customer not found' });

  db.prepare('UPDATE customers SET name = ?, phone = ?, email = ? WHERE id = ?').run(
    name ?? existing.name,
    phone ?? existing.phone,
    email ?? existing.email,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// DELETE customer
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM customers WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Customer not found' });

  db.prepare('DELETE FROM customers WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
