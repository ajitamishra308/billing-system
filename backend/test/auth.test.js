const test = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const authRoutes = require('../routes/auth');

function startApp() {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const port = server.address().port;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}/api/auth` });
    });
  });
}

test('signup creates a new user and login works for that account', async () => {
  const { server, baseUrl } = await startApp();
  const username = `tester_${Date.now()}`;

  try {
    const signupRes = await fetch(`${baseUrl}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        username,
        password: 'secret123',
      }),
    });

    assert.equal(signupRes.status, 201, 'signup should return 201');
    const signupData = await signupRes.json();
    assert.equal(signupData.user.username, username);
    assert.ok(signupData.token, 'token should be returned on signup');

    const loginRes = await fetch(`${baseUrl}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username,
        password: 'secret123',
      }),
    });

    assert.equal(loginRes.status, 200, 'login should succeed for the new user');
    const loginData = await loginRes.json();
    assert.equal(loginData.user.username, username);
    assert.ok(loginData.token, 'login should return a token');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
