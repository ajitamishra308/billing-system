const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/stats', (req, res) => {
  const totalSales = db.prepare('SELECT COALESCE(SUM(total), 0) AS v FROM bills').get().v;
  const totalBills = db.prepare('SELECT COUNT(*) AS v FROM bills').get().v;
  const totalProducts = db.prepare('SELECT COUNT(*) AS v FROM products').get().v;
  const totalCustomers = db.prepare('SELECT COUNT(*) AS v FROM customers').get().v;

  const recentSales = db
    .prepare(
      `SELECT b.bill_no, b.total, b.created_at, c.name AS customer_name
       FROM bills b JOIN customers c ON c.id = b.customer_id
       ORDER BY b.id DESC LIMIT 5`
    )
    .all();

  // Sales overview for last 7 days
  const salesByDay = db
    .prepare(
      `SELECT date(created_at) AS day, COALESCE(SUM(total), 0) AS total
       FROM bills
       WHERE created_at >= datetime('now', '-6 days')
       GROUP BY date(created_at)
       ORDER BY day ASC`
    )
    .all();

  // Low stock products (helpful alert)
  const lowStock = db
    .prepare('SELECT id, name, stock FROM products WHERE stock <= 5 ORDER BY stock ASC')
    .all();

  res.json({
    totalSales,
    totalBills,
    totalProducts,
    totalCustomers,
    recentSales,
    salesByDay,
    lowStock,
  });
});

router.get('/reports', (req, res) => {
  const salesByProduct = db
    .prepare(
      `SELECT product_name, SUM(qty) AS qty_sold, SUM(total) AS revenue
       FROM bill_items GROUP BY product_name ORDER BY revenue DESC LIMIT 10`
    )
    .all();

  const paymentStatus = db
    .prepare(`SELECT status, COUNT(*) AS count FROM bills GROUP BY status`)
    .all();

  const totalRevenue = db.prepare('SELECT COALESCE(SUM(total), 0) AS v FROM bills').get().v;

  res.json({ salesByProduct, paymentStatus, totalRevenue });
});

module.exports = router;
