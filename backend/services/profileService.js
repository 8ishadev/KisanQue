const ApiError = require('../utils/ApiError');
const { User } = require('../models/User');

const ALLOWED_PROFILE_FIELDS = [
  'name',
  'phone',
  'village',
  'district',
  'state',
  'preferredLanguage',
];

const getFarmerProfile = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'Farmer profile not found.');
  }
  return user.toPublicJSON();
};

const updateFarmerProfile = async (userId, payload) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'Farmer profile not found.');
  }

  for (const field of ALLOWED_PROFILE_FIELDS) {
    if (payload[field] !== undefined) {
      user[field] = typeof payload[field] === 'string' ? payload[field].trim() : payload[field];
    }
  }

  await user.save();
  return user.toPublicJSON();
};

module.exports = { getFarmerProfile, updateFarmerProfile };
