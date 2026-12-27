import api from './api';

export const fetchCentres = async (params = {}) => {
  const response = await api.get('/centres', { params });
  return response.data.data.centres;
};

export const createCentre = async (payload) => {
  const response = await api.post('/centres', payload);
  return response.data.data.centre;
};

export const updateCentre = async (id, payload) => {
  const response = await api.put(`/centres/${id}`, payload);
  return response.data.data.centre;
};
