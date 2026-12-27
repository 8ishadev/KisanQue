process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_kisanque';
process.env.JWT_EXPIRES_IN = '1h';
process.env.MONGO_URI = 'mongodb://localhost:27017/kisanque_test';

const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');

const createApp = require('../app');
const { User } = require('../models/User');
const { ProcurementCentre } = require('../models/ProcurementCentre');
const { Slot } = require('../models/Slot');
const { signToken } = require('../utils/jwt');

const requestJson = (baseUrl, method, path, body = null, headers = {}) => {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      `${baseUrl}${path}`,
      {
        method,
        headers: {
          ...(payload
            ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
            : {}),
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

describe('Module 2 Profile, Centres & Slots API', () => {
  let server;
  let baseUrl;

  const farmerUser = new User({
    _id: new mongoose.Types.ObjectId(),
    name: 'Ramesh Patil',
    email: 'farmer@kisanque.in',
    passwordHash: 'hash',
    role: 'farmer',
    phone: '9876543212',
    village: 'Lasalgaon',
    district: 'Nashik',
    state: 'Maharashtra',
    preferredLanguage: 'mr',
  });

  const adminUser = new User({
    _id: new mongoose.Types.ObjectId(),
    name: 'Centre Admin',
    email: 'admin@kisanque.gov.in',
    passwordHash: 'hash',
    role: 'admin',
    preferredLanguage: 'en',
  });

  let farmerToken;
  let adminToken;

  const originals = {
    userFindById: User.findById,
    centreFind: ProcurementCentre.find,
    centreFindOne: ProcurementCentre.findOne,
    centreFindById: ProcurementCentre.findById,
    centreCreate: ProcurementCentre.create,
    slotFind: Slot.find,
    slotFindOne: Slot.findOne,
    slotFindById: Slot.findById,
    slotCreate: Slot.create,
  };

  before(async () => {
    farmerToken = signToken(farmerUser);
    adminToken = signToken(adminUser);

    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    User.findById = originals.userFindById;
    ProcurementCentre.find = originals.centreFind;
    ProcurementCentre.findOne = originals.centreFindOne;
    ProcurementCentre.findById = originals.centreFindById;
    ProcurementCentre.create = originals.centreCreate;
    Slot.find = originals.slotFind;
    Slot.findOne = originals.slotFindOne;
    Slot.findById = originals.slotFindById;
    Slot.create = originals.slotCreate;
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    User.findById = async (id) => {
      const targetId = String(id);
      if (targetId === farmerUser._id.toString()) return farmerUser;
      if (targetId === adminUser._id.toString()) return adminUser;
      return null;
    };
    ProcurementCentre.find = originals.centreFind;
    ProcurementCentre.findOne = originals.centreFindOne;
    ProcurementCentre.findById = originals.centreFindById;
    ProcurementCentre.create = originals.centreCreate;
    Slot.find = originals.slotFind;
    Slot.findOne = originals.slotFindOne;
    Slot.findById = originals.slotFindById;
    Slot.create = originals.slotCreate;
  });

  it('GET /api/profile returns farmer profile and blocks admin with 403', async () => {
    const farmerRes = await requestJson(baseUrl, 'GET', '/api/profile', null, {
      Authorization: `Bearer ${farmerToken}`,
    });
    assert.equal(farmerRes.status, 200);
    assert.equal(farmerRes.body.data.user.email, 'farmer@kisanque.in');

    const adminRes = await requestJson(baseUrl, 'GET', '/api/profile', null, {
      Authorization: `Bearer ${adminToken}`,
    });
    assert.equal(adminRes.status, 403);
  });

  it('PUT /api/profile updates allowed farmer fields without changing role', async () => {
    const editableFarmer = new User({
      _id: farmerUser._id,
      name: 'Ramesh Patil',
      email: 'farmer@kisanque.in',
      passwordHash: 'hash',
      role: 'farmer',
      village: 'Lasalgaon',
      district: 'Nashik',
      state: 'Maharashtra',
      preferredLanguage: 'mr',
    });
    editableFarmer.save = async () => editableFarmer;
    User.findById = async () => editableFarmer;

    const res = await requestJson(
      baseUrl,
      'PUT',
      '/api/profile',
      {
        name: 'Ramesh S. Patil',
        village: 'Niphad',
        preferredLanguage: 'hi',
        role: 'admin',
      },
      { Authorization: `Bearer ${farmerToken}` }
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.name, 'Ramesh S. Patil');
    assert.equal(res.body.data.user.village, 'Niphad');
    assert.equal(res.body.data.user.preferredLanguage, 'hi');
    assert.equal(res.body.data.user.role, 'farmer');
  });

  it('GET /api/centres returns centres list for authenticated users', async () => {
    const mockCentres = [
      new ProcurementCentre({
        _id: new mongoose.Types.ObjectId(),
        name: 'Lasalgaon Mandi',
        code: 'NSK-01',
        district: 'Nashik',
        state: 'Maharashtra',
        address: 'Lasalgaon Road',
        supportedCrops: ['Onion', 'Wheat'],
      }),
    ];

    ProcurementCentre.find = () => ({
      sort: async () => mockCentres,
    });

    const res = await requestJson(baseUrl, 'GET', '/api/centres', null, {
      Authorization: `Bearer ${farmerToken}`,
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 1);
    assert.equal(res.body.data.centres[0].code, 'NSK-01');
  });

  it('POST /api/centres requires admin role and creates centre for admin', async () => {
    const farmerRes = await requestJson(
      baseUrl,
      'POST',
      '/api/centres',
      {
        name: 'Test Centre',
        code: 'TST-01',
        district: 'Pune',
        state: 'Maharashtra',
        address: 'Pune Market Yard',
      },
      { Authorization: `Bearer ${farmerToken}` }
    );
    assert.equal(farmerRes.status, 403);

    ProcurementCentre.findOne = async () => null;
    ProcurementCentre.create = async (data) =>
      new ProcurementCentre({
        _id: new mongoose.Types.ObjectId(),
        ...data,
      });

    const adminRes = await requestJson(
      baseUrl,
      'POST',
      '/api/centres',
      {
        name: 'Pune Hub',
        code: 'pun-02',
        district: 'Pune',
        state: 'Maharashtra',
        address: 'Gultekdi Market Yard',
        supportedCrops: 'Wheat, Rice, Wheat',
      },
      { Authorization: `Bearer ${adminToken}` }
    );

    assert.equal(adminRes.status, 201);
    assert.equal(adminRes.body.data.centre.code, 'PUN-02');
    assert.deepEqual(adminRes.body.data.centre.supportedCrops, ['Wheat', 'Rice']);
  });

  it('POST /api/slots validates time order and creates slot with remainingCapacity', async () => {
    const centreId = new mongoose.Types.ObjectId();

    const invalidTimeRes = await requestJson(
      baseUrl,
      'POST',
      '/api/slots',
      {
        centreId: centreId.toString(),
        date: '2026-12-28',
        startTime: '14:00',
        endTime: '11:00',
        maxCapacity: 20,
      },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(invalidTimeRes.status, 400);

    ProcurementCentre.findById = async () => ({
      _id: centreId,
      isActive: true,
    });
    Slot.findOne = async () => null;
    Slot.create = async (data) => {
      const s = new Slot({
        _id: new mongoose.Types.ObjectId(),
        ...data,
      });
      s.populate = async () => s;
      return s;
    };

    const okRes = await requestJson(
      baseUrl,
      'POST',
      '/api/slots',
      {
        centreId: centreId.toString(),
        date: '2026-12-28',
        startTime: '09:00',
        endTime: '12:00',
        maxCapacity: 25,
      },
      { Authorization: `Bearer ${adminToken}` }
    );

    assert.equal(okRes.status, 201);
    assert.equal(okRes.body.data.slot.maxCapacity, 25);
    assert.equal(okRes.body.data.slot.remainingCapacity, 25);
  });

  it('PATCH /api/slots/:id prevents reducing maxCapacity below bookedCount', async () => {
    const slotDoc = new Slot({
      _id: new mongoose.Types.ObjectId(),
      centre: new mongoose.Types.ObjectId(),
      date: '2026-12-28',
      startTime: '09:00',
      endTime: '12:00',
      maxCapacity: 20,
      bookedCount: 12,
      isOpen: true,
    });
    slotDoc.save = async () => slotDoc;
    slotDoc.populate = async () => slotDoc;
    Slot.findById = async () => slotDoc;

    const failRes = await requestJson(
      baseUrl,
      'PATCH',
      `/api/slots/${slotDoc._id}`,
      { maxCapacity: 8 },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(failRes.status, 400);

    const okRes = await requestJson(
      baseUrl,
      'PATCH',
      `/api/slots/${slotDoc._id}`,
      { maxCapacity: 30, isOpen: false },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.data.slot.maxCapacity, 30);
    assert.equal(okRes.body.data.slot.isOpen, false);
    assert.equal(okRes.body.data.slot.remainingCapacity, 18);
  });
});
