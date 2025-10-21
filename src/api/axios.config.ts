import axios from 'axios';
import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import type { ErrorResponse } from '../types/auth.types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// Создаем экземпляр axios
const axiosInstance: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor для добавления токена в каждый запрос
axiosInstance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('access_token');
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Флаг для предотвращения множественных редиректов
let isRefreshing = false;

// Interceptor для обработки ошибок
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ErrorResponse>) => {
    const originalRequest = error.config;

    // Если токен истек (401) и это не запрос на refresh или login
    if (error.response?.status === 401 && 
        originalRequest && 
        !originalRequest.url?.includes('/refresh') &&
        !originalRequest.url?.includes('/login')) {
      
      // Предотвращаем множественные попытки refresh
      if (isRefreshing) {
        return Promise.reject(error);
      }
      
      isRefreshing = true;
      
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        
        if (refreshToken) {
          // Пытаемся обновить токен
          const response = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, {
            refreshToken,
          });

          const { token, refreshToken: newRefreshToken } = response.data;
          
          // Сохраняем новые токены
          localStorage.setItem('access_token', token);
          localStorage.setItem('refresh_token', newRefreshToken);
          
          // Повторяем оригинальный запрос с новым токеном
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          
          isRefreshing = false;
          return axiosInstance(originalRequest);
        }
      } catch (refreshError) {
        // Если refresh не удался, разлогиниваем пользователя
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        
        isRefreshing = false;
        
        // Перенаправляем на страницу логина только если мы не на ней
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        
        return Promise.reject(refreshError);
      }
      
      isRefreshing = false;
    }

    // Формируем понятное сообщение об ошибке
    const errorMessage = error.response?.data?.message || 
                        error.message || 
                        'Произошла неизвестная ошибка';

    return Promise.reject({
      message: errorMessage,
      status: error.response?.status,
      errors: error.response?.data?.errors,
    });
  }
);

export default axiosInstance;

