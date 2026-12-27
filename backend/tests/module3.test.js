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
const { Booking } = require('../models/Booking');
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

describe('Module 3 Capacity Bookings & QR Verification API', () => {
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
    slotFindById: Slot.findById,
    slotFindOneAndUpdate: Slot.findOneAndUpdate,
    slotFindByIdAndUpdate: Slot.findByIdAndUpdate,
    centreFindById: ProcurementCentre.findById,
    bookingFindOne: Booking.findOne,
    bookingFind: Booking.find,
    bookingFindById: Booking.findById,
    bookingCreate: Booking.create,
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
    Slot.findById = originals.slotFindById;
    Slot.findOneAndUpdate = originals.slotFindOneAndUpdate;
    Slot.findByIdAndUpdate = originals.slotFindByIdAndUpdate;
    ProcurementCentre.findById = originals.centreFindById;
    Booking.findOne = originals.bookingFindOne;
    Booking.find = originals.bookingFind;
    Booking.findById = originals.bookingFindById;
    Booking.create = originals.bookingCreate;
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    User.findById = async (id) => {
      const targetId = String(id);
      if (targetId === farmerUser._id.toString()) return farmerUser;
      if (targetId === adminUser._id.toString()) return adminUser;
      return null;
    };
    Slot.findById = originals.slotFindById;
    Slot.findOneAndUpdate = originals.slotFindOneAndUpdate;
    Slot.findByIdAndUpdate = originals.slotFindByIdAndUpdate;
    ProcurementCentre.findById = originals.centreFindById;
    Booking.findOne = originals.bookingFindOne;
    Booking.find = originals.bookingFind;
    Booking.findById = originals.bookingFindById;
    Booking.create = originals.bookingCreate;
  });

  it('POST /api/bookings blocks non-farmer and rejects unsupported crops', async () => {
    const slotId = new mongoose.Types.ObjectId();

    const adminRes = await requestJson(
      baseUrl,
      'POST',
      '/api/bookings',
      { slotId: slotId.toString(), cropName: 'Wheat', expectedQuantityKg: 500 },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(adminRes.status, 403);

    Slot.findById = () => ({
      populate: async () => ({
        _id: slotId,
        date: '2026-12-28',
        isOpen: true,
        centre: {
          _id: new mongoose.Types.ObjectId(),
          name: 'Lasalgaon Mandi',
          isActive: true,
          supportedCrops: ['Onion', 'Wheat'],
        },
      }),
    });

    const cropRes = await requestJson(
      baseUrl,
      'POST',
      '/api/bookings',
      { slotId: slotId.toString(), cropName: 'Mango', expectedQuantityKg: 500 },
      { Authorization: `Bearer ${farmerToken}` }
    );
    assert.equal(cropRes.status, 400);
  });

  it('POST /api/bookings returns 409 when atomic slot reservation fails (full slot)', async () => {
    const slotId = new mongoose.Types.ObjectId();
    Slot.findById = () => ({
      populate: async () => ({
        _id: slotId,
        date: '2026-12-28',
        isOpen: true,
        centre: {
          _id: new mongoose.Types.ObjectId(),
          name: 'Lasalgaon Mandi',
          isActive: true,
          supportedCrops: ['Onion'],
        },
      }),
    });
    Booking.findOne = async () => null;
    Slot.findOneAndUpdate = async () => null;

    const fullRes = await requestJson(
      baseUrl,
      'POST',
      '/api/bookings',
      { slotId: slotId.toString(), cropName: 'onion', expectedQuantityKg: 300 },
      { Authorization: `Bearer ${farmerToken}` }
    );
    assert.equal(fullRes.status, 409);
  });

  it('POST /api/bookings creates booking with KQ token and base64 QR Data URL', async () => {
    const slotId = new mongoose.Types.ObjectId();
    const centreId = new mongoose.Types.ObjectId();

    Slot.findById = () => ({
      populate: async () => ({
        _id: slotId,
        date: '2026-12-28',
        isOpen: true,
        centre: {
          _id: centreId,
          name: 'Lasalgaon Mandi',
          isActive: true,
          supportedCrops: ['Onion', 'Wheat'],
        },
      }),
    });
    Booking.findOne = async () => null;
    Slot.findOneAndUpdate = async () => ({ _id: slotId, bookedCount: 1, maxCapacity: 25 });
    Booking.create = async (data) => {
      const b = new Booking(data);
      b.populate = async () => b;
      return b;
    };

    const res = await requestJson(
      baseUrl,
      'POST',
      '/api/bookings',
      { slotId: slotId.toString(), cropName: 'onion', expectedQuantityKg: 450 },
      { Authorization: `Bearer ${farmerToken}` }
    );

    assert.equal(res.status, 201);
    assert.equal(res.body.data.booking.cropName, 'Onion');
    assert.match(res.body.data.booking.tokenNumber, /^KQ-20261228-[A-Z0-9]{5}$/);
    assert.ok(res.body.data.booking.qrCodeData.startsWith('data:image/png;base64,'));
    assert.equal(res.body.data.booking.queueStatus, 'booked');
  });

  it('GET /api/bookings/my returns farmer bookings and PATCH cancel restores slot capacity', async () => {
    const slotId = new mongoose.Types.ObjectId();
    const bookingDoc = new Booking({
      _id: new mongoose.Types.ObjectId(),
      farmer: farmerUser._id,
      centre: new mongoose.Types.ObjectId(),
      slot: slotId,
      cropName: 'Wheat',
      expectedQuantityKg: 200,
      tokenNumber: 'KQ-20261228-AB12C',
      qrCodeData: 'data:image/png;base64,test',
      queueStatus: 'booked',
      isVerified: false,
    });

    Booking.find = () => ({
      populate: () => ({
        sort: async () => [bookingDoc],
      }),
    });

    const myRes = await requestJson(baseUrl, 'GET', '/api/bookings/my', null, {
      Authorization: `Bearer ${farmerToken}`,
    });
    assert.equal(myRes.status, 200);
    assert.equal(myRes.body.count, 1);

    let decremented = false;
    bookingDoc.save = async () => bookingDoc;
    bookingDoc.populate = async () => bookingDoc;
    Booking.findById = async () => bookingDoc;
    Slot.findOneAndUpdate = async () => {
      decremented = true;
      return { _id: slotId, bookedCount: 0 };
    };

    const cancelRes = await requestJson(
      baseUrl,
      'PATCH',
      `/api/bookings/${bookingDoc._id}/cancel`,
      null,
      { Authorization: `Bearer ${farmerToken}` }
    );
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.booking.queueStatus, 'cancelled');
    assert.equal(decremented, true);
  });

  it('POST /api/bookings/verify parses JSON QR payload, verifies arrival, and blocks re-verify', async () => {
    const centreId = new mongoose.Types.ObjectId();
    const bookingDoc = new Booking({
      _id: new mongoose.Types.ObjectId(),
      farmer: farmerUser._id,
      centre: centreId,
      slot: new mongoose.Types.ObjectId(),
      cropName: 'Onion',
      expectedQuantityKg: 500,
      tokenNumber: 'KQ-20261228-ZX91Q',
      qrCodeData: 'data:image/png;base64,test',
      queueStatus: 'booked',
      isVerified: false,
    });
    bookingDoc.centre = { _id: centreId, name: 'Lasalgaon Mandi' };
    bookingDoc.save = async () => bookingDoc;
    bookingDoc.populate = async () => bookingDoc;

    Booking.findOne = (query) => {
      if (query.tokenNumber) {
        return { populate: async () => bookingDoc };
      }
      return { sort: async () => ({ queuePosition: 3 }) };
    };

    const farmerAttempt = await requestJson(
      baseUrl,
      'POST',
      '/api/bookings/verify',
      { tokenNumber: 'KQ-20261228-ZX91Q' },
      { Authorization: `Bearer ${farmerToken}` }
    );
    assert.equal(farmerAttempt.status, 403);

    const qrPayload = JSON.stringify({
      app: 'KisanQue',
      tokenNumber: 'KQ-20261228-ZX91Q',
      bookingId: bookingDoc._id.toString(),
    });

    const verifyRes = await requestJson(
      baseUrl,
      'POST',
      '/api/bookings/verify',
      { qrData: qrPayload, centreId: centreId.toString() },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.data.booking.isVerified, true);
    assert.equal(verifyRes.body.data.booking.queueStatus, 'checked_in');
    assert.equal(verifyRes.body.data.booking.queuePosition, 4);

    const duplicateVerify = await requestJson(
      baseUrl,
      'POST',
      '/api/bookings/verify',
      { tokenNumber: 'KQ-20261228-ZX91Q' },
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(duplicateVerify.status, 409);
  });

  it('GET /api/bookings/centre/:centreId returns centre bookings for admin', async () => {
    const centreId = new mongoose.Types.ObjectId();
    ProcurementCentre.findById = async () => ({ _id: centreId, name: 'Lasalgaon Mandi' });
    Booking.find = () => ({
      populate: () => ({
        sort: async () => [
          {
            _id: new mongoose.Types.ObjectId(),
            tokenNumber: 'KQ-20261228-A1B2C',
            cropName: 'Onion',
            expectedQuantityKg: 350,
            queueStatus: 'booked',
            slot: { date: '2026-12-28' },
            farmer: { name: 'Ramesh Patil', phone: '9876543212' },
          },
        ],
      }),
    });

    const res = await requestJson(
      baseUrl,
      'GET',
      `/api/bookings/centre/${centreId.toString()}?date=2026-12-28`,
      null,
      { Authorization: `Bearer ${adminToken}` }
    );
    assert.equal(res.status, 200);
    assert.equal(res.body.count, 1);
  });
});
