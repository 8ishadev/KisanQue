const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');

const register = asyncHandler(async (req, res) => {
  const result = await authService.registerFarmer(req.body);

  res.status(201).json({
    success: true,
    message: 'Farmer account registered successfully.',
    data: result,
  });

  
});

const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser(req.body);

  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data: result,
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toPublicJSON(),
    },
  });
});

module.exports = { register, login, getMe };
