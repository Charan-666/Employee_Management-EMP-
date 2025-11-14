import axios from 'axios';

const API_BASE_URL = 'http://localhost:5148/api';

// Create axios instance with proper configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: false,
  timeout: 10000,
  // Handle HTTPS certificate issues
  validateStatus: (status) => status < 500,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {

    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {

    if (error.code === 'ERR_NETWORK') {

    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: async (credentials: { username: string; password: string }) => {
    try {
      console.log('Login attempt with:', { email: credentials.username });
      
      const formData = new FormData();
      formData.append('username', credentials.username);
      formData.append('password', credentials.password);
      
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        body: formData,
      });
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const responseClone = response.clone();
        try {
          const errorJson = await response.json();

          throw new Error(errorJson.message || 'Invalid credentials');
        } catch (parseError) {
          try {
            const errorText = await responseClone.text();

            throw new Error('Invalid credentials');
          } catch {
            throw new Error('Invalid credentials');
          }
        }
      }
      
      const result = await response.json();
      console.log('Login successful:', result);
      return result;
    } catch (error) {

      throw error;
    }
  },
};

export const departmentAPI = {
  getAll: async () => {
    const response = await api.get('/department');
    return response.data;
  },
  create: async (data: any) => {
    const response = await api.post('/department', data);
    return response.data;
  },
  update: async (id: number, data: any) => {
    const response = await api.put(`/department/${id}`, data);
    return response.data;
  },
  delete: async (id: number) => {
    await api.delete(`/department/${id}`);
  },
};

export default api;