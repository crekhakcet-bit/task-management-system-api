import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getErrorMessage = (error) => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please try again.';
  }
  if (!error.response) {
    return 'Unable to reach the server. Please ensure the backend is running on http://localhost:5050.';
  }
  return error.message || 'An unexpected error occurred.';
};

export const checkServerHealth = async () => {
  const { data } = await axios.get('/health', { timeout: 5000 });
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
