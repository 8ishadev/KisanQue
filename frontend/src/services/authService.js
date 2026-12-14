import api from './api';

export const registerFarmer = async (payload) => {
  const response = await api.post('/auth/register', payload);
  return response.data.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data.data;
};

export const fetchCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data.data.user;
};
