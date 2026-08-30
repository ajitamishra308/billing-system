const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

function createToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

router.post('/signup', (req, res) => {
  const { name, username, password } = req.body;

  if (!name || !username || !password) {
    return res.status(400).json({ error: 'Name, username and password are required' });
  }

  const trimmedName = name.trim();
  const trimmedUsername = username.trim();

  if (!trimmedName || !trimmedUsername || !password.trim()) {
    return res.status(400).json({ error: 'Name, username and password are required' });
  }

  const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get(trimmedUsername);
  if (existingUser) {
    return res.status(409).json({ error: 'Username already exists. Please login instead.' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);
  const userInsert = db.prepare(
    'INSERT INTO users (username, password, name) VALUES (?, ?, ?)'
  );

  const result = userInsert.run(trimmedUsername, hashedPassword, trimmedName);
  const user = db.prepare('SELECT id, username, name FROM users WHERE id = ?').get(result.lastInsertRowid);
  const token = createToken(user);

  return res.status(201).json({
    token,
    user: { id: user.id, username: user.username, name: user.name },
  });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username.trim());
  if (!user) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }

  const token = createToken(user);

  res.json({
    token,
    user: { id: user.id, username: user.username, name: user.name },
  });
});

module.exports = router;
