import api from './api';

export const fetchFarmerProfile = async () => {
  const response = await api.get('/profile');
  return response.data.data.user;
};

export const updateFarmerProfile = async (payload) => {
  const response = await api.put('/profile', payload);
  return response.data.data.user;
};
