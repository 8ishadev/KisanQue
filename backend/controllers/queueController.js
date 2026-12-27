const asyncHandler = require('../utils/asyncHandler');
const queueService = require('../services/queueService');

const getCentreQueue = asyncHandler(async (req, res) => {
  const result = await queueService.getCentreQueue(req.params.centreId, {
    date: req.query.date,
  });

  res.status(200).json({
    success: true,
    count: result.queue.length,
    data: result,
  });
});

const updateQueueEntry = asyncHandler(async (req, res) => {
  const booking = await queueService.updateQueueEntry(req.params.bookingId, req.body);

  res.status(200).json({
    success: true,
    message: `Queue updated for token ${booking.tokenNumber}.`,
    data: { booking },
  });
});

module.exports = { getCentreQueue, updateQueueEntry };
