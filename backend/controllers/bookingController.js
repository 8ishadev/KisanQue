const asyncHandler = require('../utils/asyncHandler');
const bookingService = require('../services/bookingService');

const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user._id, req.body);

  res.status(201).json({
    success: true,
    message: 'Slot booked successfully. Your digital QR token is ready.',
    data: { booking },
  });
});

const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getMyBookings(req.user._id);

  res.status(200).json({
    success: true,
    count: bookings.length,
    data: { bookings },
  });
});

const cancelMyBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelMyBooking(req.params.id, req.user._id);

  res.status(200).json({
    success: true,
    message: 'Booking cancelled and slot capacity restored.',
    data: { booking },
  });
});

const getCentreBookings = asyncHandler(async (req, res) => {
  const bookings = await bookingService.getCentreBookings(req.params.centreId, {
    date: req.query.date,
    status: req.query.status,
    search: req.query.search,
  });

  res.status(200).json({
    success: true,
    count: bookings.length,
    data: { bookings },
  });
});

const verifyBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.verifyBookingArrival(req.body);

  res.status(200).json({
    success: true,
    message: `Arrival verified for token ${booking.tokenNumber}.`,
    data: { booking },
  });
});

module.exports = {
  createBooking,
  getMyBookings,
  cancelMyBooking,
  getCentreBookings,
  verifyBooking,
};
