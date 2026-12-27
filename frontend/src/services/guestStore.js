const GUEST_TASKS_KEY = 'taskflow-guest-tasks';

const DEFAULT_GUEST_TASKS = [
  {
    _id: 'guest-1',
    title: 'Review Milestone 3 REST API Documentation',
    description: 'Verify all CRUD endpoints, validation rules, and Postman tests.',
    status: 'Completed',
    priority: 'High',
    category: 'Study',
    dueDate: new Date(Date.now() - 86400000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    _id: 'guest-2',
    title: 'Prepare Viva Demonstration Script',
    description: 'Practice 2-3 minute walkthrough of Express, Mongoose, and React UI.',
    status: 'In Progress',
    priority: 'High',
    category: 'Study',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    _id: 'guest-3',
    title: 'Submit Final Project Report',
    description: 'Upload GitHub repository link and Postman screenshots.',
    status: 'Pending',
    priority: 'Medium',
    category: 'Work',
    dueDate: new Date(Date.now() - 86400000).toISOString(), // Overdue sample
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    _id: 'guest-4',
    title: 'Organize Weekly Study Schedule',
    description: 'Plan study blocks for Node.js, MongoDB, and React.',
    status: 'Pending',
    priority: 'Low',
    category: 'Personal',
    dueDate: new Date(Date.now() + 86400000 * 5).toISOString(),
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

const loadTasks = () => {
  try {
    const raw = localStorage.getItem(GUEST_TASKS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore parse errors
  }
  localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(DEFAULT_GUEST_TASKS));
  return [...DEFAULT_GUEST_TASKS];
};

const saveTasks = (tasks) => {
  localStorage.setItem(GUEST_TASKS_KEY, JSON.stringify(tasks));
};

export const guestGetTasks = async (params = {}) => {
  let list = loadTasks();
  const { status, priority, category, search, sort = 'latest', page = 1, limit = 10 } = params;

  if (status) list = list.filter((t) => t.status === status);
  if (priority) list = list.filter((t) => t.priority === priority);
  if (category) list = list.filter((t) => t.category === category);
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter((t) => t.title.toLowerCase().includes(q));
  }

  if (sort === 'oldest') {
    list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  } else if (sort === 'dueDate') {
    list.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    });
  } else {
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  const currentPage = Number(page) || 1;
  const itemsPerPage = Number(limit) || 10;
  const totalTasks = list.length;
  const totalPages = Math.ceil(totalTasks / itemsPerPage);
  const start = (currentPage - 1) * itemsPerPage;
  const data = list.slice(start, start + itemsPerPage);

  return {
    success: true,
    message: 'Tasks retrieved successfully',
    data,
    pagination: {
      currentPage,
      itemsPerPage,
      totalTasks,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPreviousPage: currentPage > 1,
    },
  };
};

export const guestGetTaskById = async (id) => {
  const task = loadTasks().find((t) => t._id === id);
  if (!task) throw new Error('Task not found');
  return { success: true, message: 'Task retrieved successfully', data: task };
};

export const guestCreateTask = async (payload) => {
  const now = new Date().toISOString();
  const newTask = {
    _id: `guest-${Date.now()}`,
    title: payload.title,
    description: payload.description || '',
    status: payload.status || 'Pending',
    priority: payload.priority || 'Medium',
    category: payload.category || 'Other',
    dueDate: payload.dueDate || null,
    createdAt: now,
    updatedAt: now,
  };
  const tasks = loadTasks();
  tasks.unshift(newTask);
  saveTasks(tasks);
  return { success: true, message: 'Task created successfully', data: newTask };
};

export const guestUpdateTask = async (id, payload) => {
  const tasks = loadTasks();
  const idx = tasks.findIndex((t) => t._id === id);
  if (idx === -1) throw new Error('Task not found');
  tasks[idx] = { ...tasks[idx], ...payload, updatedAt: new Date().toISOString() };
  saveTasks(tasks);
  return { success: true, message: 'Task updated successfully', data: tasks[idx] };
};

export const guestDeleteTask = async (id) => {
  const tasks = loadTasks();
  const idx = tasks.findIndex((t) => t._id === id);
  if (idx === -1) throw new Error('Task not found');
  const [deleted] = tasks.splice(idx, 1);
  saveTasks(tasks);
  return { success: true, message: 'Task deleted successfully', data: deleted };
};

export const guestGetTaskStats = async () => {
  const tasks = loadTasks();
  return {
    success: true,
    message: 'Task statistics retrieved successfully',
    data: {
      total: tasks.length,
      pending: tasks.filter((t) => t.status === 'Pending').length,
      inProgress: tasks.filter((t) => t.status === 'In Progress').length,
      completed: tasks.filter((t) => t.status === 'Completed').length,
    },
  };
};

export const guestGetOverdueTasks = async () => {
  const now = new Date();
  const tasks = loadTasks()
    .filter((t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'Completed')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  return { success: true, message: 'Overdue tasks retrieved successfully', data: tasks };
};
