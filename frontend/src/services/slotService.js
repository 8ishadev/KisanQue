import api from './api';

export const fetchSlots = async (params = {}) => {
  const response = await api.get('/slots', { params });
  return response.data.data.slots;
};

export const createSlot = async (payload) => {
  const response = await api.post('/slots', payload);
  return response.data.data.slot;
};

export const updateSlot = async (id, payload) => {
  const response = await api.patch(`/slots/${id}`, payload);
  return response.data.data.slot;
};
