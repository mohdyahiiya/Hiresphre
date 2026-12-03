import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hiresphere_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message || error.message || 'Something went wrong.';
    return Promise.reject({
      message,
      status: error.response?.status,
      code: error.response?.data?.code,
      errors: error.response?.data?.errors,
    });
  }
);

export const getFileUrl = (relativePath) => {
  if (!relativePath) return '';
  if (relativePath.startsWith('http')) return relativePath;
  const serverOrigin = import.meta.env.VITE_SERVER_URL || '';
  return `${serverOrigin}${relativePath}`;
};

export default api;
