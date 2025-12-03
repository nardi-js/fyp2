import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  try {
    const authData = JSON.parse(localStorage.getItem('auth-storage'));
    if (authData?.token) {
      config.headers.Authorization = `Bearer ${authData.token}`;
    }
  } catch (error) {
    // Silently fail - request will proceed without auth
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth-storage');
      window.location.href = '/welcome';
    }
    return Promise.reject(error);
  }
);

export default api;
