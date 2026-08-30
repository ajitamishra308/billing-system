const express = require('express');
const db = require('../db');

const router = express.Router();

// GET all products (with optional search + pagination)
router.get('/', (req, res) => {
  const { search = '', page = 1, limit = 10 } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  const searchTerm = `%${search}%`;
  const total = db
    .prepare('SELECT COUNT(*) AS c FROM products WHERE name LIKE ? OR code LIKE ?')
    .get(searchTerm, searchTerm).c;

  const products = db
    .prepare(
      'SELECT * FROM products WHERE name LIKE ? OR code LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?'
    )
    .all(searchTerm, searchTerm, Number(limit), offset);

  res.json({ products, total, page: Number(page), limit: Number(limit) });
});

// GET single product
router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// CREATE product
router.post('/', (req, res) => {
  const { name, category, price, stock } = req.body;
  if (!name || !category || price === undefined || stock === undefined) {
    return res.status(400).json({ error: 'name, category, price and stock are required' });
  }

  const lastProduct = db.prepare('SELECT code FROM products ORDER BY id DESC LIMIT 1').get();
  let nextNum = 1;
  if (lastProduct && lastProduct.code) {
    const num = parseInt(lastProduct.code.replace(/\D/g, ''), 10);
    if (!isNaN(num)) nextNum = num + 1;
  }
  const code = `P${String(nextNum).padStart(3, '0')}`;

  const result = db
    .prepare('INSERT INTO products (code, name, category, price, stock) VALUES (?, ?, ?, ?, ?)')
    .run(code, name, category, price, stock);

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json(product);
});

// UPDATE product
router.put('/:id', (req, res) => {
  const { name, category, price, stock } = req.body;
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  db.prepare('UPDATE products SET name = ?, category = ?, price = ?, stock = ? WHERE id = ?').run(
    name ?? existing.name,
    category ?? existing.category,
    price ?? existing.price,
    stock ?? existing.stock,
    req.params.id
  );

  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  res.json(updated);
});

// DELETE product
router.delete('/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

module.exports = router;
