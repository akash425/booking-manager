import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';

const getAuthTokenFromStorage = (): string | null => {
  return (
    localStorage.getItem('authToken') ||
    localStorage.getItem('token') ||
    localStorage.getItem('jwt')
  );
};

const clearAuthTokens = (): void => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('token');
  localStorage.removeItem('jwt');
};

const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001'
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getAuthTokenFromStorage();
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Clear auth tokens
      clearAuthTokens();
      
      // Redirect to login page immediately
      // Only redirect if not already on login page to avoid redirect loops
      if (window.location.pathname !== '/login') {
        // Use window.location.replace to prevent back button navigation
        window.location.replace('/login');
        // Return a rejected promise that won't trigger error handlers
        return Promise.reject(new Error('Unauthorized - redirecting to login'));
      }
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;

