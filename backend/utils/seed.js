const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { env, validateEnv } = require('../config/env');
const { connectDB } = require('../config/db');
const { User } = require('../models/User');
const { ProcurementCentre } = require('../models/ProcurementCentre');
const { Slot } = require('../models/Slot');

const DEFAULT_ACCOUNTS = [
  {
    name: 'KisanQue Centre Admin',
    email: 'admin@kisanque.gov.in',
    password: 'Admin@123',
    role: 'admin',
    phone: '9876543210',
    district: 'Mumbai Suburban',
    state: 'Maharashtra',
    preferredLanguage: 'en',
  },
  {
    name: 'Govt Agriculture Officer',
    email: 'officer@kisanque.gov.in',
    password: 'Officer@123',
    role: 'officer',
    phone: '9876543211',
    district: 'Pune',
    state: 'Maharashtra',
    preferredLanguage: 'en',
  },
  {
    name: 'Ramesh Patil (Demo Farmer)',
    email: 'farmer@kisanque.in',
    password: 'Farmer@123',
    role: 'farmer',
    phone: '9876543212',
    village: 'Lasalgaon',
    district: 'Nashik',
    state: 'Maharashtra',
    preferredLanguage: 'mr',
  },
];

const DEFAULT_CENTRES = [
  {
    name: 'Lasalgaon Krishi Upaj Mandi',
    code: 'NSK-01',
    district: 'Nashik',
    state: 'Maharashtra',
    address: 'Plot 14, Station Road, Lasalgaon, Taluka Niphad, Nashik 422306',
    supportedCrops: ['Onion', 'Wheat', 'Soybean', 'Maize'],
    isActive: true,
  },
  {
    name: 'Pune Haveli Procurement Hub',
    code: 'PUN-01',
    district: 'Pune',
    state: 'Maharashtra',
    address: 'Market Yard Gate 3, Gultekdi, Pune 411037',
    supportedCrops: ['Wheat', 'Rice', 'Sugarcane', 'Tur Dal'],
    isActive: true,
  },
  {
    name: 'Kalmeshwar Grain Procurement Centre',
    code: 'NGP-01',
    district: 'Nagpur',
    state: 'Maharashtra',
    address: 'APMC Campus, Amravati Highway, Kalmeshwar, Nagpur 441501',
    supportedCrops: ['Cotton', 'Soybean', 'Wheat', 'Gram'],
    isActive: true,
  },
];

const formatDateOffset = (daysFromToday) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return d.toISOString().slice(0, 10);
};

const seedData = async () => {
  try {
    validateEnv();
    await connectDB(env.mongoUri);
    console.log('Connected to MongoDB. Seeding default KisanQue data...');

    let adminUser = null;

    for (const account of DEFAULT_ACCOUNTS) {
      const existing = await User.findOne({ email: account.email });
      if (existing) {
        console.log(`[SKIP] ${account.role} already exists: ${account.email}`);
        if (account.role === 'admin') adminUser = existing;
        continue;
      }

      const passwordHash = await bcrypt.hash(account.password, 10);
      const created = await User.create({
        name: account.name,
        email: account.email,
        passwordHash,
        role: account.role,
        phone: account.phone,
        village: account.village || '',
        district: account.district || '',
        state: account.state || '',
        preferredLanguage: account.preferredLanguage,
      });

      if (account.role === 'admin') adminUser = created;
      console.log(`[CREATED] ${account.role}: ${account.email} (password: ${account.password})`);
    }

    const slotWindows = [
      { startTime: '08:00', endTime: '11:00', maxCapacity: 25 },
      { startTime: '11:30', endTime: '14:30', maxCapacity: 30 },
      { startTime: '15:00', endTime: '18:00', maxCapacity: 20 },
    ];
    const dates = [formatDateOffset(0), formatDateOffset(1), formatDateOffset(2)];

    for (const centreDef of DEFAULT_CENTRES) {
      let centre = await ProcurementCentre.findOne({ code: centreDef.code });
      if (centre) {
        console.log(`[SKIP] Centre already exists: ${centreDef.code}`);
      } else {
        centre = await ProcurementCentre.create({
          ...centreDef,
          createdBy: adminUser ? adminUser._id : null,
        });
        console.log(`[CREATED] Centre: ${centre.name} (${centre.code})`);
      }

      for (const date of dates) {
        for (const win of slotWindows) {
          const existingSlot = await Slot.findOne({
            centre: centre._id,
            date,
            startTime: win.startTime,
            endTime: win.endTime,
          });
          if (!existingSlot) {
            await Slot.create({
              centre: centre._id,
              date,
              startTime: win.startTime,
              endTime: win.endTime,
              maxCapacity: win.maxCapacity,
              isOpen: true,
            });
          }
        }
      }
    }

    console.log('Seeding completed.');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedData();
