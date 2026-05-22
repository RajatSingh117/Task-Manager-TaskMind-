import axios from 'axios';

/**
 * Pre-configured Axios instance for future API integration.
 *
 * Usage (when backend is ready):
 *   import api from '../services/api';
 *   const response = await api.get('/tasks');
 *   const data = await api.post('/projects', payload);
 */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ─── Request Interceptor ────────────────────────────────
// Attach auth token from localStorage on every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ─── Response Interceptor ───────────────────────────────
// Handle common error patterns (401 redirect, etc.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      localStorage.removeItem('mockUserId');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
