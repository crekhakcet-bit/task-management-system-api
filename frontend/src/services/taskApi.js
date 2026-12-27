import axios from 'axios';
import {
  guestGetTasks,
  guestGetTaskById,
  guestCreateTask,
  guestUpdateTask,
  guestDeleteTask,
  guestGetTaskStats,
  guestGetOverdueTasks,
} from './guestStore';

const isProd = import.meta.env.PROD;
const configuredApiUrl = import.meta.env.VITE_API_BASE_URL;
const API_KEY_STORAGE = 'taskflow-api-key';
const GUEST_MODE_STORAGE = 'taskflow-guest-mode';

export const getStoredApiKey = () => sessionStorage.getItem(API_KEY_STORAGE) || '';
export const setStoredApiKey = (key) => sessionStorage.setItem(API_KEY_STORAGE, key.trim());
export const clearStoredApiKey = () => sessionStorage.removeItem(API_KEY_STORAGE);

export const isGuestMode = () => sessionStorage.getItem(GUEST_MODE_STORAGE) === 'true';
export const setGuestMode = (enabled) => {
  if (enabled) sessionStorage.setItem(GUEST_MODE_STORAGE, 'true');
  else sessionStorage.removeItem(GUEST_MODE_STORAGE);
};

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
  if (isGuestMode()) return { success: true, data: { status: 'OK' } };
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
  if (isGuestMode()) return guestGetTasks(params);
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null)
  );
  const { data } = await api.get('/tasks', { params: cleanParams });
  return data;
};

export const getTaskById = async (id) => {
  if (isGuestMode()) return guestGetTaskById(id);
  const { data } = await api.get(`/tasks/${id}`);
  return data;
};

export const createTask = async (payload) => {
  if (isGuestMode()) return guestCreateTask(payload);
  const { data } = await api.post('/tasks', payload);
  return data;
};

export const updateTask = async (id, payload) => {
  if (isGuestMode()) return guestUpdateTask(id, payload);
  const { data } = await api.patch(`/tasks/${id}`, payload);
  return data;
};

export const deleteTask = async (id) => {
  if (isGuestMode()) return guestDeleteTask(id);
  const { data } = await api.delete(`/tasks/${id}`);
  return data;
};

export const getTaskStats = async () => {
  if (isGuestMode()) return guestGetTaskStats();
  const { data } = await api.get('/tasks/stats');
  return data;
};

export const getOverdueTasks = async () => {
  if (isGuestMode()) return guestGetOverdueTasks();
  const { data } = await api.get('/tasks/overdue');
  return data;
};
