const ApiError = require('../utils/ApiError');
const { Booking } = require('../models/Booking');
const { ProcurementCentre } = require('../models/ProcurementCentre');
const { emitQueueUpdated, emitFarmerNotification } = require('../sockets/socketServer');

const QUEUE_STATUS_LIST = ['checked_in', 'in_queue', 'called', 'completed'];

const POPULATE_QUEUE = [
  { path: 'farmer', select: 'name email phone village district state preferredLanguage' },
  { path: 'centre', select: 'name code district state address' },
  { path: 'slot', select: 'date startTime endTime' },
];

const buildQueueNotification = (booking) => {
  const centreName = booking.centre?.name || 'Procurement Centre';
  const posText = booking.queuePosition ? `Queue #${booking.queuePosition}` : 'Queue updated';

  let title = `Queue Update (${booking.tokenNumber})`;
  let message = `${centreName}: Status is now ${booking.queueStatus.replace('_', ' ')} (${posText}).`;

  if (booking.queueStatus === 'called') {
    title = `Your Turn Now! (${booking.tokenNumber})`;
    message = `Please proceed to the weighing bay at ${centreName} (${posText}).`;
  } else if (booking.queueStatus === 'completed') {
    title = `Queue Completed (${booking.tokenNumber})`;
    message = `Your queue turn at ${centreName} has been marked completed.`;
  }

  return {
    id: `${booking._id}-${Date.now()}`,
    type: 'queue',
    bookingId: String(booking._id),
    tokenNumber: booking.tokenNumber,
    queueStatus: booking.queueStatus,
    queuePosition: booking.queuePosition,
    centreId: String(booking.centre?._id || booking.centre),
    centreName,
    title,
    message,
    createdAt: new Date().toISOString(),
  };
};

const getCentreQueue = async (centreId, { date } = {}) => {
  const centre = await ProcurementCentre.findById(centreId);
  if (!centre) {
    throw new ApiError(404, 'Procurement centre not found.');
  }

  let queue = await Booking.find({
    centre: centreId,
    queueStatus: { $in: QUEUE_STATUS_LIST },
  })
    .populate(POPULATE_QUEUE)
    .sort({ queuePosition: 1, verifiedAt: 1, createdAt: 1 });

  if (date) {
    queue = queue.filter((b) => b.slot && b.slot.date === date);
  }

  const summary = {
    checkedIn: queue.filter((b) => b.queueStatus === 'checked_in').length,
    inQueue: queue.filter((b) => b.queueStatus === 'in_queue').length,
    called: queue.filter((b) => b.queueStatus === 'called').length,
    completed: queue.filter((b) => b.queueStatus === 'completed').length,
    totalActive: queue.filter((b) => b.queueStatus !== 'completed').length,
    currentlyServing: queue.filter((b) => b.queueStatus === 'called'),
  };

  return {
    centre,
    queue,
    summary,
  };
};

const updateQueueEntry = async (bookingId, { queuePosition, queueStatus }) => {
  const booking = await Booking.findById(bookingId).populate(POPULATE_QUEUE);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (booking.queueStatus === 'cancelled') {
    throw new ApiError(400, 'Cannot update queue for a cancelled booking.');
  }

  if (!booking.isVerified && booking.queueStatus === 'booked') {
    throw new ApiError(400, 'Farmer must be verified at the gate before entering the live queue.');
  }

  if (queuePosition !== undefined) {
    booking.queuePosition = queuePosition;
  }

  if (queueStatus !== undefined) {
    booking.queueStatus = queueStatus;
  }

  await booking.save();
  const populated = await booking.populate(POPULATE_QUEUE);

  const centreId = populated.centre?._id || populated.centre;
  const farmerId = populated.farmer?._id || populated.farmer;

  emitQueueUpdated(centreId, {
    centreId: String(centreId),
    booking: populated,
    action: 'queue_updated',
    updatedAt: new Date().toISOString(),
  });

  emitFarmerNotification(farmerId, buildQueueNotification(populated));

  return populated;
};

module.exports = {
  getCentreQueue,
  updateQueueEntry,
  buildQueueNotification,
};
