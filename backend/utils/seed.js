const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const { env, validateEnv } = require('../config/env');
const { connectDB } = require('../config/db');
const { User } = require('../models/User');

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

const seedUsers = async () => {
  try {
    validateEnv();
    await connectDB(env.mongoUri);
    console.log('Connected to MongoDB. Seeding default KisanQue accounts...');

    for (const account of DEFAULT_ACCOUNTS) {
      const existing = await User.findOne({ email: account.email });
      if (existing) {
        console.log(`[SKIP] ${account.role} already exists: ${account.email}`);
        continue;
      }

      const passwordHash = await bcrypt.hash(account.password, 10);
      await User.create({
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

      console.log(`[CREATED] ${account.role}: ${account.email} (password: ${account.password})`);
    }

    console.log('Seeding completed.');
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedUsers();
