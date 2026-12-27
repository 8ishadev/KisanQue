const { body, param, query } = require('express-validator');

const ACTIVE_QUEUE_STATUSES = ['checked_in', 'in_queue', 'called', 'completed'];

const getCentreQueueValidation = [
  param('centreId').isMongoId().withMessage('Invalid procurement centre ID'),
  query('date')
    .optional()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format'),
];

const updateQueueValidation = [
  param('bookingId').isMongoId().withMessage('Invalid booking ID'),
  body('queuePosition')
    .optional()
    .isInt({ min: 1, max: 10000 })
    .withMessage('Queue position must be a positive whole number')
    .toInt(),
  body('queueStatus')
    .optional()
    .isIn(ACTIVE_QUEUE_STATUSES)
    .withMessage(`Queue status must be one of: ${ACTIVE_QUEUE_STATUSES.join(', ')}`),
  body().custom((value) => {
    if (value?.queuePosition === undefined && value?.queueStatus === undefined) {
      throw new Error('Provide queuePosition or queueStatus to update the queue entry.');
    }
    return true;
  }),
];

module.exports = {
  ACTIVE_QUEUE_STATUSES,
  getCentreQueueValidation,
  updateQueueValidation,
};
