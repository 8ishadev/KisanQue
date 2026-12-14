const { body } = require('express-validator');
const { LANGUAGES } = require('../models/User');

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail({ gmail_remove_dots: false }),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be at least 6 characters long'),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[0-9+\-\s]{7,15}$/)
    .withMessage('Phone number must be 7 to 15 digits'),
  body('village').optional().trim().isLength({ max: 100 }).withMessage('Village is too long'),
  body('district').optional().trim().isLength({ max: 100 }).withMessage('District is too long'),
  body('state').optional().trim().isLength({ max: 100 }).withMessage('State is too long'),
  body('preferredLanguage')
    .optional()
    .isIn(LANGUAGES)
    .withMessage(`Preferred language must be one of: ${LANGUAGES.join(', ')}`),
];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please enter a valid email address')
    .normalizeEmail({ gmail_remove_dots: false }),
  body('password').notEmpty().withMessage('Password is required'),
];

module.exports = { registerValidation, loginValidation };
