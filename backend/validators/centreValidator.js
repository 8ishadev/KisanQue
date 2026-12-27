const { body, param } = require('express-validator');

const centreFieldsValidation = (isOptional = false) => {
  const applyReq = (validator, msg) =>
    isOptional ? validator.optional() : validator.notEmpty().withMessage(msg);

  return [
    applyReq(body('name').trim(), 'Centre name is required')
      .isLength({ min: 2, max: 120 })
      .withMessage('Centre name must be between 2 and 120 characters'),
    applyReq(body('code').trim(), 'Centre code is required')
      .isLength({ min: 2, max: 20 })
      .withMessage('Centre code must be between 2 and 20 characters'),
    applyReq(body('district').trim(), 'District is required')
      .isLength({ min: 2, max: 80 })
      .withMessage('District must be between 2 and 80 characters'),
    applyReq(body('state').trim(), 'State is required')
      .isLength({ min: 2, max: 80 })
      .withMessage('State must be between 2 and 80 characters'),
    applyReq(body('address').trim(), 'Address is required')
      .isLength({ min: 4, max: 250 })
      .withMessage('Address must be between 4 and 250 characters'),
    body('supportedCrops')
      .optional()
      .custom((val) => Array.isArray(val) || typeof val === 'string')
      .withMessage('supportedCrops must be an array or comma-separated string'),
    body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
  ];
};

const createCentreValidation = centreFieldsValidation(false);

const updateCentreValidation = [
  param('id').isMongoId().withMessage('Invalid procurement centre ID'),
  ...centreFieldsValidation(true),
];

module.exports = { createCentreValidation, updateCentreValidation };
