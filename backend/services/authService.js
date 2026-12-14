const bcrypt = require('bcrypt');
const ApiError = require('../utils/ApiError');
const { User } = require('../models/User');
const { signToken } = require('../utils/jwt');

const SALT_ROUNDS = 10;

const registerFarmer = async ({
  name,
  email,
  password,
  phone = '',
  village = '',
  district = '',
  state = '',
  preferredLanguage = 'en',
}) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Public registration always creates a farmer account to prevent role escalation.
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    passwordHash,
    role: 'farmer',
    phone: phone.trim(),
    village: village.trim(),
    district: district.trim(),
    state: state.trim(),
    preferredLanguage,
  });

  const token = signToken(user);

  return {
    token,
    user: user.toPublicJSON(),
  };
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user);

  return {
    token,
    user: user.toPublicJSON(),
  };
};

module.exports = { registerFarmer, loginUser };
