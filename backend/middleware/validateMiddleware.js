const { validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

/**
 * Collects express-validator errors and passes a structured 400 ApiError to errorHandler.
 */
const validateRequest = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return next(new ApiError(400, 'Validation failed', formattedErrors));
};

module.exports = { validateRequest };
