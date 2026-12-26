import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api'),
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor — attaches the correct auth token.
 * - Doctor routes (/doctor) use mk_doctor_token
 * - All other routes use mk_token (patient token)
 */
api.interceptors.request.use((config) => {
  const url = config.url || '';
  const isDoctorRoute = url.startsWith('/doctor') || url.startsWith('/auth/doctor');

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  const token = isDoctorRoute
    ? localStorage.getItem('mk_doctor_token')
    : localStorage.getItem('mk_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

/**
 * Response interceptor — handle 401/403 gracefully.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || '';
    const isDoctorRoute = url.startsWith('/doctor') || url.startsWith('/auth/doctor');
    if (error.response?.status === 401 && isDoctorRoute) {
      // Doctor session expired — clear doctor token and redirect
      localStorage.removeItem('mk_doctor_token');
      window.location.href = '/doctor/login';
    }
    return Promise.reject(error);
  }
);

export default api;
