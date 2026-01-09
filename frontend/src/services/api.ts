// frontend/src/services/api.ts - ЗАМЕНИТЕ ВЕСЬ ФАЙЛ
import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Добавляем interceptor для JWT токена
api.interceptors.request.use(
  (config) => {
    console.log('📤 API Request:', {
      url: config.url,
      method: config.method,
      data: config.data,
    });
    
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Token added');
    } else {
      console.warn('⚠️ No access token found!');
    }
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Обновление токена
api.interceptors.response.use(
  (response) => {
    console.log('✅ API Response:', {
      url: response.config.url,
      status: response.status,
    });
    return response;
  },
  async (error) => {
    console.error('❌ API Error:', {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
    });
    
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        const response = await axios.post(`${API_URL}/token/refresh/`, {
          refresh: refreshToken,
        });
        
        const { access } = response.data;
        localStorage.setItem('access_token', access);
        
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials: { username: string; password: string }) =>
    api.post('/login/', credentials),
  register: (credentials: { username: string; email: string; password: string }) =>
    api.post('/register/', credentials),
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  },
};

export const taskAPI = {
  getTasks: (params?: { status?: string; search?: string }) =>
    api.get('/tasks/', { params }),
  getTask: (id: number) => api.get(`/tasks/${id}/`),
  createTask: (task: any) => api.post('/tasks/', task),
  updateTask: (id: number, task: any) => api.patch(`/tasks/${id}/`, task),
  deleteTask: (id: number) => api.delete(`/tasks/${id}/`),
  markInProgress: (id: number) => api.post(`/tasks/${id}/mark_in_progress/`),
  markDone: (id: number) => api.post(`/tasks/${id}/mark_done/`),
  markTodo: (id: number) => api.post(`/tasks/${id}/mark_todo/`),
  getStats: () => api.get('/tasks/stats/'),
};

export default api;