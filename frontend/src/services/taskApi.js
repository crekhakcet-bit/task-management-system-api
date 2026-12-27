import axios from 'axios';

const isProd = import.meta.env.PROD;
const configuredApiUrl = import.meta.env.VITE_API_BASE_URL;
const API_KEY_STORAGE = 'taskflow-api-key';

export const getStoredApiKey = () => sessionStorage.getItem(API_KEY_STORAGE) || '';
export const setStoredApiKey = (key) => sessionStorage.setItem(API_KEY_STORAGE, key.trim());
export const clearStoredApiKey = () => sessionStorage.removeItem(API_KEY_STORAGE);

const api = axios.create({
  baseURL: configuredApiUrl || (isProd ? '' : '/api'),
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const key = getStoredApiKey();
  if (key) {
    config.headers['x-api-key'] = key;
  }
  return config;
});

export const getErrorMessage = (error) => {
  if (isProd && !configuredApiUrl) {
    return 'No public backend API URL is configured. Set VITE_API_BASE_URL to connect to a live server.';
  }
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  if (!error.response) {
    return 'Unable to reach the backend server. Please ensure the API is running and accessible.';
  }
  return error.message || 'An unexpected error occurred.';
};

export const checkServerHealth = async () => {
  if (isProd && !configuredApiUrl) {
    throw new Error('No public backend API URL is configured.');
  }
  const healthUrl = configuredApiUrl
    ? `${configuredApiUrl.replace(/\/api\/?$/, '')}/`
    : '/health';
  const { data } = await axios.get(healthUrl, { timeout: 5000 });
  return data;
};

export const getTasks = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/tasks', { params: cleanParams });
  return data;
};

export const getTaskById = async (id) => {
  const { data } = await api.get(`/tasks/${id}`);
  return data;
};

export const createTask = async (payload) => {
  const { data } = await api.post('/tasks', payload);
  return data;
};

export const updateTask = async (id, payload) => {
  const { data } = await api.patch(`/tasks/${id}`, payload);
  return data;
};

export const deleteTask = async (id) => {
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};

export const getTaskStats = async () => {
  const { data } = await api.get('/tasks/stats');
  return data;
};

export const getOverdueTasks = async () => {
  const { data } = await api.get('/tasks/overdue');
  return data;
};
