process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_kisanque';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGO_URI = 'mongodb://localhost:27017/kisanque_test';

const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');

const createApp = require('../app');
const { User } = require('../models/User');
const { signToken } = require('../utils/jwt');
const { authorize } = require('../middleware/authMiddleware');

const requestJson = (baseUrl, method, path, body = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      `${baseUrl}${path}`,
      {
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            body: raw ? JSON.parse(raw) : null,
          });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
};

describe('Module 1 Backend Auth & Health API', () => {
  let server;
  let baseUrl;
  const originalFindOne = User.findOne;
  const originalCreate = User.create;
  const originalFindById = User.findById;

  before(async () => {
    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    User.findOne = originalFindOne;
    User.create = originalCreate;
    User.findById = originalFindById;
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    User.findOne = originalFindOne;
    User.create = originalCreate;
    User.findById = originalFindById;
  });

  it('GET /api/health returns service status', async () => {
    const res = await requestJson(baseUrl, 'GET', '/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.service, 'kisanque-backend');
  });

  it('POST /api/auth/register rejects invalid inputs with 400', async () => {
    const res = await requestJson(baseUrl, 'POST', '/api/auth/register', {
      name: 'A',
      email: 'not-an-email',
      password: '123',
    });
    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    assert.ok(res.body.errors.length >= 3);
  });

  it('POST /api/auth/register creates a farmer account even if role is spoofed', async () => {
    let createdDoc = null;
    User.findOne = async () => null;
    User.create = async (data) => {
      createdDoc = new User({
        _id: new mongoose.Types.ObjectId(),
        ...data,
      });
      return createdDoc;
    };

    const res = await requestJson(baseUrl, 'POST', '/api/auth/register', {
      name: 'Suresh Deshmukh',
      email: 'Suresh@Example.com',
      password: 'Password@123',
      role: 'admin',
      village: 'Niphad',
      district: 'Nashik',
      state: 'Maharashtra',
      preferredLanguage: 'mr',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, 'farmer');
    assert.equal(res.body.data.user.email, 'suresh@example.com');
    assert.equal(res.body.data.user.preferredLanguage, 'mr');
    assert.equal(res.body.data.user.passwordHash, undefined);
    assert.ok(createdDoc.passwordHash.startsWith('$2'));
  });

  it('POST /api/auth/register returns 409 for duplicate email', async () => {
    User.findOne = async () => ({ _id: 'existing' });

    const res = await requestJson(baseUrl, 'POST', '/api/auth/register', {
      name: 'Duplicate Farmer',
      email: 'dup@example.com',
      password: 'Password@123',
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('POST /api/auth/login authenticates valid credentials and returns JWT', async () => {
    const passwordHash = await bcrypt.hash('Admin@123', 10);
    const mockAdmin = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Centre Admin',
      email: 'admin@kisanque.gov.in',
      passwordHash,
      role: 'admin',
      preferredLanguage: 'en',
    });

    User.findOne = () => ({
      select: async () => mockAdmin,
    });

    const res = await requestJson(baseUrl, 'POST', '/api/auth/login', {
      email: 'admin@kisanque.gov.in',
      password: 'Admin@123',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.role, 'admin');
    assert.equal(res.body.data.user.passwordHash, undefined);
  });

  it('POST /api/auth/login rejects wrong password with 401', async () => {
    const passwordHash = await bcrypt.hash('Correct@123', 10);
    const mockUser = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Officer',
      email: 'officer@kisanque.gov.in',
      passwordHash,
      role: 'officer',
    });

    User.findOne = () => ({
      select: async () => mockUser,
    });

    const res = await requestJson(baseUrl, 'POST', '/api/auth/login', {
      email: 'officer@kisanque.gov.in',
      password: 'WrongPassword',
    });

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('GET /api/auth/me rejects missing token with 401 and returns user for valid token', async () => {
    const unauthRes = await requestJson(baseUrl, 'GET', '/api/auth/me');
    assert.equal(unauthRes.status, 401);

    const user = new User({
      _id: new mongoose.Types.ObjectId(),
      name: 'Farmer Me',
      email: 'farmer@kisanque.in',
      passwordHash: 'hashed',
      role: 'farmer',
      preferredLanguage: 'hi',
    });
    const token = signToken(user);
    User.findById = async (id) => (id === user._id.toString() ? user : null);

    const authRes = await requestJson(baseUrl, 'GET', '/api/auth/me', null, {
      Authorization: `Bearer ${token}`,
    });

    assert.equal(authRes.status, 200);
    assert.equal(authRes.body.data.user.email, 'farmer@kisanque.in');
    assert.equal(authRes.body.data.user.preferredLanguage, 'hi');
  });

  it('authorize middleware blocks unauthorized roles with 403', () => {
    const middleware = authorize('admin', 'officer');
    let nextErr = null;
    middleware({ user: { role: 'farmer' } }, {}, (err) => {
      nextErr = err;
    });
    assert.equal(nextErr.statusCode, 403);

    let allowedErr = 'unset';
    middleware({ user: { role: 'officer' } }, {}, (err) => {
      allowedErr = err;
    });
    assert.equal(allowedErr, undefined);
  });
});
