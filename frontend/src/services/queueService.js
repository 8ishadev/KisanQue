import api from './api';

export const fetchCentreQueue = async (centreId, params = {}) => {
  const response = await api.get(`/queue/centre/${centreId}`, { params });
  return response.data.data;
};

export const updateQueueEntry = async (bookingId, payload) => {
  const response = await api.patch(`/queue/${bookingId}`, payload);
  return response.data.data.booking;
};
