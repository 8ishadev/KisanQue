import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'kisanque_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const extractApiError = (error, fallbackMessage = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (!data) {
    return { message: error?.message || fallbackMessage, fieldErrors: {} };
  }

  const fieldErrors = {};
  if (Array.isArray(data.errors)) {
    data.errors.forEach((err) => {
      if (err.field && !fieldErrors[err.field]) {
        fieldErrors[err.field] = err.message;
      }
    });
  }

  return {
    message: data.message || fallbackMessage,
    fieldErrors,
  };
};

export default api;
