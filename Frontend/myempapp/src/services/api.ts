import axios from 'axios';

// Backend is running on HTTPS
const API_BASE_URL = 'https://localhost:7228/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to add token and handle form data
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Convert JSON data to FormData for POST/PUT/PATCH requests (unless Content-Type is explicitly set to application/json)
  if (['post', 'put', 'patch'].includes(config.method?.toLowerCase() || '') && 
      config.data && 
      !(config.data instanceof FormData) && 
      !(config.data instanceof URLSearchParams) &&
      typeof config.data === 'object' &&
      config.headers['Content-Type'] !== 'application/json') {
    
    const formData = new FormData();
    Object.keys(config.data).forEach(key => {
      if (config.data[key] !== null && config.data[key] !== undefined) {
        formData.append(key, config.data[key]);
      }
    });
    config.data = formData;
    
    // Remove Content-Type header to let browser set it with boundary for FormData
    delete config.headers['Content-Type'];
  }
  
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Success:', response.config.url, response.status);
    return response;
  },
  (error) => {
    // Don't log 404 errors for endpoints where it's expected (no data found)
    const expectedNotFoundEndpoints = ['/offboarding/my-status'];
    const isExpected404 = error.response?.status === 404 && 
      expectedNotFoundEndpoints.some(endpoint => error.config?.url?.includes(endpoint));
    
    if (error.code === 'ERR_NETWORK') {
      // Network error handling without console output
    }
    
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

export default api;