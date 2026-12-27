import api from './api';

export const createBooking = async (payload) => {
  const response = await api.post('/bookings', payload);
  return response.data.data.booking;
};

export const fetchMyBookings = async () => {
  const response = await api.get('/bookings/my');
  return response.data.data.bookings;
};

export const cancelMyBooking = async (bookingId) => {
  const response = await api.patch(`/bookings/${bookingId}/cancel`);
  return response.data.data.booking;
};

export const fetchCentreBookings = async (centreId, params = {}) => {
  const response = await api.get(`/bookings/centre/${centreId}`, { params });
  return response.data.data.bookings;
};

export const verifyBookingArrival = async (payload) => {
  const response = await api.post('/bookings/verify', payload);
  return response.data.data.booking;
};
