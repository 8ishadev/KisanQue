const { body, param, query } = require('express-validator');

const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const listSlotsValidation = [
  query('centreId').optional().isMongoId().withMessage('Invalid centreId filter'),
  query('date').optional().matches(DATE_REGEX).withMessage('date must be YYYY-MM-DD'),
];

const createSlotValidation = [
  body('centreId')
    .notEmpty()
    .withMessage('Procurement centre is required')
    .isMongoId()
    .withMessage('Invalid procurement centre ID'),
  body('date')
    .trim()
    .notEmpty()
    .withMessage('Slot date is required')
    .matches(DATE_REGEX)
    .withMessage('Date must be in YYYY-MM-DD format'),
  body('startTime')
    .trim()
    .notEmpty()
    .withMessage('Start time is required')
    .matches(TIME_REGEX)
    .withMessage('Start time must be in HH:mm (24-hour) format'),
  body('endTime')
    .trim()
    .notEmpty()
    .withMessage('End time is required')
    .matches(TIME_REGEX)
    .withMessage('End time must be in HH:mm (24-hour) format'),
  body('maxCapacity')
    .notEmpty()
    .withMessage('Maximum capacity is required')
    .isInt({ min: 1, max: 5000 })
    .withMessage('Maximum capacity must be a whole number between 1 and 5000')
    .toInt(),
  body('isOpen').optional().isBoolean().withMessage('isOpen must be a boolean'),
];

const updateSlotValidation = [
  param('id').isMongoId().withMessage('Invalid slot ID'),
  body('maxCapacity')
    .optional()
    .isInt({ min: 1, max: 5000 })
    .withMessage('Maximum capacity must be a whole number between 1 and 5000')
    .toInt(),
  body('isOpen').optional().isBoolean().withMessage('isOpen must be a boolean'),
  body('date').optional().trim().matches(DATE_REGEX).withMessage('Date must be YYYY-MM-DD'),
  body('startTime').optional().trim().matches(TIME_REGEX).withMessage('Start time must be HH:mm'),
  body('endTime').optional().trim().matches(TIME_REGEX).withMessage('End time must be HH:mm'),
];

module.exports = { listSlotsValidation, createSlotValidation, updateSlotValidation };
