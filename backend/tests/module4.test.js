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
const { Booking } = require('../models/Booking');
const { signToken } = require('../utils/jwt');
const { initSocketServer, getIO } = require('../sockets/socketServer');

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

describe('Module 4 Live Queue & Socket.IO API', () => {
  let server;
  let baseUrl;

  const farmerUser = new User({
    _id: new mongoose.Types.ObjectId(),
    name: 'Ramesh Patil',
    email: 'farmer@kisanque.in',
    passwordHash: 'hash',
    role: 'farmer',
  });

  const adminUser = new User({
    _id: new mongoose.Types.ObjectId(),
    name: 'Centre Admin',
    email: 'admin@kisanque.gov.in',
    passwordHash: 'hash',
    role: 'admin',
  });

  let farmerToken;
  let adminToken;

  const originals = {
    userFindById: User.findById,
    centreFindById: ProcurementCentre.findById,
    bookingFind: Booking.find,
    bookingFindById: Booking.findById,
  };

  before(async () => {
    farmerToken = signToken(farmerUser);
    adminToken = signToken(adminUser);

    const app = createApp();
    server = http.createServer(app);
    initSocketServer(server);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    User.findById = originals.userFindById;
    ProcurementCentre.findById = originals.centreFindById;
    Booking.find = originals.bookingFind;
    Booking.findById = originals.bookingFindById;
    const io = getIO();
    if (io) io.close();
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    User.findById = async (id) => {
      const targetId = String(id);
      if (targetId === farmerUser._id.toString()) return farmerUser;
      if (targetId === adminUser._id.toString()) return adminUser;
      return null;
    };
    ProcurementCentre.findById = originals.centreFindById;
    Booking.find = originals.bookingFind;
    Booking.findById = originals.bookingFindById;
  });

  it('GET /api/queue/centre/:centreId returns live queue and summary counts', async () => {
    const centreId = new mongoose.Types.ObjectId();
    ProcurementCentre.findById = async () => ({
      _id: centreId,
      name: 'Lasalgaon Mandi',
      code: 'NSK-01',
    });

    const queueItems = [
      {
        _id: new mongoose.Types.ObjectId(),
        tokenNumber: 'KQ-20261227-11111',
        queueStatus: 'called',
        queuePosition: 1,
        slot: { date: '2026-12-27' },
      },
      {
        _id: new mongoose.Types.ObjectId(),
        tokenNumber: 'KQ-20261227-22222',
        queueStatus: 'in_queue',
        queuePosition: 2,
        slot: { date: '2026-12-27' },
      },
    ];

    Booking.find = () => ({
      populate: () => ({
        sort: async () => queueItems,
      }),
    });

    const res = await requestJson(
      baseUrl,
      'GET',
      `/api/queue/centre/${centreId.toString()}?date=2026-12-27`,
      null,
      { Authorization: `Bearer ${farmerToken}` }
    );

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 2);
    assert.equal(res.body.data.summary.called, 1);
    assert.equal(res.body.data.summary.inQueue, 1);
    assert.equal(res.body.data.summary.currentlyServing.length, 1);
  });

  it('PATCH /api/queue/:bookingId restricts to admin and rejects unverified bookings', async () => {
    const bookingId = new mongoose.Types.ObjectId();

    const farmerRes = await requestJson(
      baseUrl,
      'PATCH',
      `/api/queue/${bookingId.toString()}`,
      { queueStatus: 'in_queue' },
      { Authorization: `Bearer ${farmerToken}` }
    );
    assert.equal(farmerRes.status, 403);

    const emptyRes = await requestJson(
      baseUrl,
      'PATCH',
      `/api/queue/${bookingId.toString()}`,
      {},
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(emptyRes.status, 400);

    Booking.findById = () => ({
      populate: async () => ({
        _id: bookingId,
        queueStatus: 'booked',
        isVerified: false,
      }),
    });

    const unverifiedRes = await requestJson(
      baseUrl,
      'PATCH',
      `/api/queue/${bookingId.toString()}`,
      { queueStatus: 'called' },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(unverifiedRes.status, 400);
  });

  it('PATCH /api/queue/:bookingId updates status/position and emits Socket.IO events', async () => {
    const centreId = new mongoose.Types.ObjectId();
    const bookingDoc = new Booking({
      _id: new mongoose.Types.ObjectId(),
      farmer: farmerUser._id,
      centre: centreId,
      slot: new mongoose.Types.ObjectId(),
      cropName: 'Onion',
      expectedQuantityKg: 350,
      tokenNumber: 'KQ-20261227-QUEUE',
      qrCodeData: 'data:image/png;base64,test',
      isVerified: true,
      queueStatus: 'checked_in',
      queuePosition: 2,
    });
    bookingDoc.centre = { _id: centreId, name: 'Lasalgaon Mandi', code: 'NSK-01' };
    bookingDoc.farmer = { _id: farmerUser._id, name: 'Ramesh Patil' };
    bookingDoc.save = async () => bookingDoc;
    bookingDoc.populate = async () => bookingDoc;

    Booking.findById = () => ({
      populate: async () => bookingDoc,
    });

    const emittedEvents = [];
    const io = getIO();
    const originalTo = io.to.bind(io);
    io.to = (room) => ({
      emit: (event, payload) => {
        emittedEvents.push({ room, event, payload });
      },
    });

    try {
      const res = await requestJson(
        baseUrl,
        'PATCH',
        `/api/queue/${bookingDoc._id.toString()}`,
        { queuePosition: 1, queueStatus: 'called' },
        { Authorization: `Bearer ${adminToken}` }
      );

      assert.equal(res.status, 200);
      assert.equal(res.body.data.booking.queueStatus, 'called');
      assert.equal(res.body.data.booking.queuePosition, 1);

      const queueEvt = emittedEvents.find((e) => e.event === 'queue:updated');
      const notifEvt = emittedEvents.find((e) => e.event === 'notification:new');
      assert.ok(queueEvt);
      assert.equal(queueEvt.room, `centre:${centreId.toString()}`);
      assert.ok(notifEvt);
      assert.equal(notifEvt.room, `farmer:${farmerUser._id.toString()}`);
    } finally {
      io.to = originalTo;
    }
  });
});
