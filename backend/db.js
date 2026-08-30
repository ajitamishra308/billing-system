const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new DatabaseSync(path.join(__dirname, 'billing.sqlite'));
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

// ---------- Schema ----------
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS bills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bill_no TEXT UNIQUE NOT NULL,
  customer_id INTEGER NOT NULL,
  subtotal REAL NOT NULL,
  discount REAL NOT NULL DEFAULT 0,
  tax REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL,
  payment_mode TEXT NOT NULL DEFAULT 'Cash',
  status TEXT NOT NULL DEFAULT 'Paid',
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE IF NOT EXISTS bill_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bill_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  product_name TEXT NOT NULL,
  qty INTEGER NOT NULL,
  price REAL NOT NULL,
  total REAL NOT NULL,
  FOREIGN KEY (bill_id) REFERENCES bills(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id)
);
`);

// ---------- Seed default admin user ----------
const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
if (userCount === 0) {
  const hashed = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO users (username, password, name) VALUES (?, ?, ?)')
    .run('admin', hashed, 'Admin');
  console.log('Seeded default user -> username: admin | password: admin123');
}

// ---------- Seed sample products/customers (only if empty) ----------
const productCount = db.prepare('SELECT COUNT(*) AS c FROM products').get().c;
if (productCount === 0) {
  const insertProduct = db.prepare(
    'INSERT INTO products (code, name, category, price, stock) VALUES (?, ?, ?, ?, ?)'
  );
  const sampleProducts = [
    ['P001', 'Laptop', 'Electronics', 45000, 10],
    ['P002', 'Mouse', 'Electronics', 800, 25],
    ['P003', 'Keyboard', 'Electronics', 1200, 15],
    ['P004', 'Water Bottle', 'Accessories', 350, 30],
    ['P005', 'Notebook', 'Stationery', 60, 50],
  ];
  for (const row of sampleProducts) insertProduct.run(...row);
}

const customerCount = db.prepare('SELECT COUNT(*) AS c FROM customers').get().c;
if (customerCount === 0) {
  const insertCustomer = db.prepare(
    'INSERT INTO customers (code, name, phone, email) VALUES (?, ?, ?, ?)'
  );
  const sampleCustomers = [
    ['C001', 'Rohan Sharma', '9876543210', 'rohan@gmail.com'],
    ['C002', 'Priya Verma', '9123456789', 'priya@gmail.com'],
    ['C003', 'Amit Singh', '8765432109', 'amit@gmail.com'],
  ];
  for (const row of sampleCustomers) insertCustomer.run(...row);
}

module.exports = db;
