const express = require('express');
const bookingController = require('../controllers/bookingController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  createBookingValidation,
  centreBookingsValidation,
  verifyBookingValidation,
  bookingIdParamValidation,
} = require('../validators/bookingValidator');

const router = express.Router();

router.use(authenticate);

router.post(
  '/',
  authorize('farmer'),
  createBookingValidation,
  validateRequest,
  bookingController.createBooking
);
router.get('/my', authorize('farmer'), bookingController.getMyBookings);
router.patch(
  '/:id/cancel',
  authorize('farmer'),
  bookingIdParamValidation,
  validateRequest,
  bookingController.cancelMyBooking
);

router.get(
  '/centre/:centreId',
  authorize('admin'),
  centreBookingsValidation,
  validateRequest,
  bookingController.getCentreBookings
);
router.post(
  '/verify',
  authorize('admin'),
  verifyBookingValidation,
  validateRequest,
  bookingController.verifyBooking
);

module.exports = router;
