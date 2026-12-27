const { body, param, query } = require('express-validator');
const { QUEUE_STATUSES } = require('../models/Booking');

const createBookingValidation = [
  body('slotId')
    .notEmpty()
    .withMessage('Slot ID is required')
    .isMongoId()
    .withMessage('Invalid slot ID'),
  body('cropName')
    .trim()
    .notEmpty()
    .withMessage('Crop name is required')
    .isLength({ min: 2, max: 80 })
    .withMessage('Crop name must be between 2 and 80 characters'),
  body('expectedQuantityKg')
    .notEmpty()
    .withMessage('Expected quantity is required')
    .isFloat({ min: 1, max: 1000000 })
    .withMessage('Expected quantity must be between 1 and 1,000,000 kg')
    .toFloat(),
];

const centreBookingsValidation = [
  param('centreId').isMongoId().withMessage('Invalid procurement centre ID'),
  query('date')
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format'),
  query('status')
    .optional()
    .isIn(QUEUE_STATUSES)
    .withMessage(`Status must be one of: ${QUEUE_STATUSES.join(', ')}`),
];

const verifyBookingValidation = [
  body('centreId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid centre ID'),
  body().custom((value) => {
    const raw = value?.tokenNumber || value?.qrData || value?.payload;
    if (!raw || typeof raw !== 'string' || !raw.trim()) {
      throw new Error('Provide either tokenNumber or qrData to verify a booking.');
    }
    return true;
  }),
];

const bookingIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid booking ID'),
];

module.exports = {
  createBookingValidation,
  centreBookingsValidation,
  verifyBookingValidation,
  bookingIdParamValidation,
};
