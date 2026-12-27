const express = require('express');
const queueController = require('../controllers/queueController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  getCentreQueueValidation,
  updateQueueValidation,
} = require('../validators/queueValidator');

const router = express.Router();

router.use(authenticate);

router.get(
  '/centre/:centreId',
  getCentreQueueValidation,
  validateRequest,
  queueController.getCentreQueue
);

router.patch(
  '/:bookingId',
  authorize('admin'),
  updateQueueValidation,
  validateRequest,
  queueController.updateQueueEntry
);

module.exports = router;
