const mongoose = require('mongoose');
const ApiError = require('../utils/ApiError');
const { Booking } = require('../models/Booking');
const { Slot } = require('../models/Slot');
const { ProcurementCentre } = require('../models/ProcurementCentre');
const {
  generateTokenNumber,
  generateQrDataUrl,
  parseVerificationInput,
} = require('./qrTokenService');
const { emitQueueUpdated, emitFarmerNotification } = require('../sockets/socketServer');

const POPULATE_BOOKING = [
  { path: 'farmer', select: 'name email phone village district state preferredLanguage' },
  { path: 'centre', select: 'name code district state address supportedCrops' },
  { path: 'slot', select: 'date startTime endTime maxCapacity bookedCount isOpen' },
];

const createBooking = async (farmerId, { slotId, cropName, expectedQuantityKg }) => {
  const slot = await Slot.findById(slotId).populate('centre');
  if (!slot || !slot.centre) {
    throw new ApiError(404, 'Selected procurement slot was not found.');
  }

  if (!slot.centre.isActive) {
    throw new ApiError(400, 'This procurement centre is currently inactive.');
  }

  if (!slot.isOpen) {
    throw new ApiError(400, 'This slot is closed for bookings.');
  }

  const trimmedCrop = cropName.trim();
  const supported = slot.centre.supportedCrops || [];
  let canonicalCrop = trimmedCrop;
  if (supported.length > 0) {
    const matched = supported.find((c) => c.toLowerCase() === trimmedCrop.toLowerCase());
    if (!matched) {
      throw new ApiError(
        400,
        `"${trimmedCrop}" is not procured at ${slot.centre.name}. Supported crops: ${supported.join(', ')}.`
      );
    }
    canonicalCrop = matched;
  }

  const existingActiveBooking = await Booking.findOne({
    farmer: farmerId,
    slot: slotId,
    queueStatus: { $ne: 'cancelled' },
  });
  if (existingActiveBooking) {
    throw new ApiError(409, 'You already have an active booking for this slot.');
  }

  // Atomically reserve one spot only if slot is still open and under maxCapacity.
  const reservedSlot = await Slot.findOneAndUpdate(
    {
      _id: slotId,
      isOpen: true,
      $expr: { $lt: ['$bookedCount', '$maxCapacity'] },
    },
    { $inc: { bookedCount: 1 } },
    { new: true }
  );

  if (!reservedSlot) {
    throw new ApiError(409, 'Sorry, this slot just reached full capacity or was closed.');
  }

  try {
    const bookingId = new mongoose.Types.ObjectId();
    const tokenNumber = generateTokenNumber(slot.date);
    const qrCodeData = await generateQrDataUrl({
      tokenNumber,
      bookingId,
      centreId: slot.centre._id,
      slotId: slot._id,
    });

    const booking = await Booking.create({
      _id: bookingId,
      farmer: farmerId,
      centre: slot.centre._id,
      slot: slot._id,
      cropName: canonicalCrop,
      expectedQuantityKg,
      tokenNumber,
      qrCodeData,
      queueStatus: 'booked',
    });

    return booking.populate(POPULATE_BOOKING);
  } catch (error) {
    await Slot.findByIdAndUpdate(slotId, { $inc: { bookedCount: -1 } });
    if (error.code === 11000) {
      throw new ApiError(409, 'Duplicate booking or token conflict. Please try again.');
    }
    throw error;
  }
};

const getMyBookings = async (farmerId) => {
  return Booking.find({ farmer: farmerId })
    .populate(POPULATE_BOOKING)
    .sort({ createdAt: -1 });
};

const cancelMyBooking = async (bookingId, farmerId) => {
  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (booking.farmer.toString() !== farmerId.toString()) {
    throw new ApiError(403, 'You can only cancel your own bookings.');
  }

  if (booking.isVerified || booking.queueStatus !== 'booked') {
    throw new ApiError(400, 'Only unverified bookings in "booked" status can be cancelled.');
  }

  booking.queueStatus = 'cancelled';
  await booking.save();

  await Slot.findOneAndUpdate(
    { _id: booking.slot, bookedCount: { $gt: 0 } },
    { $inc: { bookedCount: -1 } }
  );

  return booking.populate(POPULATE_BOOKING);
};

const getCentreBookings = async (centreId, { date, status, search } = {}) => {
  const centre = await ProcurementCentre.findById(centreId);
  if (!centre) {
    throw new ApiError(404, 'Procurement centre not found.');
  }

  const filter = { centre: centreId };
  if (status) {
    filter.queueStatus = status;
  }

  let bookings = await Booking.find(filter)
    .populate(POPULATE_BOOKING)
    .sort({ createdAt: -1 });

  if (date) {
    bookings = bookings.filter((b) => b.slot && b.slot.date === date);
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    bookings = bookings.filter(
      (b) =>
        b.tokenNumber.toLowerCase().includes(q) ||
        b.cropName.toLowerCase().includes(q) ||
        (b.farmer?.name && b.farmer.name.toLowerCase().includes(q)) ||
        (b.farmer?.phone && b.farmer.phone.includes(q))
    );
  }

  return bookings;
};

const verifyBookingArrival = async ({ tokenNumber, qrData, payload, centreId }) => {
  const normalizedToken = parseVerificationInput({ tokenNumber, qrData, payload });

  const booking = await Booking.findOne({ tokenNumber: normalizedToken }).populate(POPULATE_BOOKING);
  if (!booking) {
    throw new ApiError(404, `No booking found with token "${normalizedToken}".`);
  }

  if (centreId && booking.centre && booking.centre._id.toString() !== centreId) {
    throw new ApiError(
      400,
      `Token ${booking.tokenNumber} belongs to ${booking.centre.name}, not the selected centre.`
    );
  }

  if (booking.queueStatus === 'cancelled') {
    throw new ApiError(400, `Booking ${booking.tokenNumber} was cancelled and cannot be verified.`);
  }

  if (booking.isVerified) {
    throw new ApiError(
      409,
      `Booking ${booking.tokenNumber} was already verified at ${new Date(
        booking.verifiedAt
      ).toLocaleString()}.`
    );
  }

  const latestInQueue = await Booking.findOne({
    centre: booking.centre._id,
    queuePosition: { $ne: null },
    queueStatus: { $in: ['checked_in', 'in_queue', 'called'] },
  }).sort({ queuePosition: -1 });

  booking.isVerified = true;
  booking.verifiedAt = new Date();
  booking.queueStatus = 'checked_in';
  booking.queuePosition = (latestInQueue?.queuePosition || 0) + 1;

  await booking.save();
  const populated = await booking.populate(POPULATE_BOOKING);

  const verifiedCentreId = populated.centre?._id || populated.centre;
  const verifiedFarmerId = populated.farmer?._id || populated.farmer;
  emitQueueUpdated(verifiedCentreId, {
    centreId: String(verifiedCentreId),
    booking: populated,
    action: 'checked_in',
    updatedAt: new Date().toISOString(),
  });
  emitFarmerNotification(verifiedFarmerId, {
    id: `${populated._id}-checkin-${Date.now()}`,
    type: 'queue',
    bookingId: String(populated._id),
    tokenNumber: populated.tokenNumber,
    queueStatus: populated.queueStatus,
    queuePosition: populated.queuePosition,
    centreId: String(verifiedCentreId),
    centreName: populated.centre?.name || 'Procurement Centre',
    title: `Checked In (${populated.tokenNumber})`,
    message: `Arrival verified at ${populated.centre?.name || 'centre'}. Assigned Queue #${populated.queuePosition}.`,
    createdAt: new Date().toISOString(),
  });

  return populated;
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelMyBooking,
  getCentreBookings,
  verifyBookingArrival,
};
