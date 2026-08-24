import axios from 'axios';

/**
 * Custom Axios API Instance for CampusLoop
 * Uses relative path '/api' which works directly with Vite proxy or production API host.
 */
const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach JWT Bearer Token if present
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('campusloop_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global Error Handler
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid -> clear local storage if unauthenticated
      if (localStorage.getItem('campusloop_token')) {
        console.warn('Session expired. Clearing invalid authentication token.');
        localStorage.removeItem('campusloop_token');
        localStorage.removeItem('campusloop_user');
      }
    }
    return Promise.reject(error);
  }
);

export default API;
