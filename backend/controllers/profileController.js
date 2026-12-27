const asyncHandler = require('../utils/asyncHandler');
const profileService = require('../services/profileService');

const getProfile = asyncHandler(async (req, res) => {
  const user = await profileService.getFarmerProfile(req.user._id);

  res.status(200).json({
    success: true,
    data: { user },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await profileService.updateFarmerProfile(req.user._id, req.body);

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

module.exports = { getProfile, updateProfile };
