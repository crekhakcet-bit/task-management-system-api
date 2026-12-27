import { useCallback, useEffect, useState } from 'react';
import {
  Menu,
  Plus,
  Search,
  LayoutList,
  Kanban,
  Sun,
  Moon,
  RefreshCw,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  LogOut,
} from 'lucide-react';
import {
  checkServerHealth,
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
  getOverdueTasks,
  getErrorMessage,
  getStoredApiKey,
  setStoredApiKey,
  clearStoredApiKey,
  isGuestMode,
  setGuestMode,
} from './services/taskApi';
import { useTheme } from './hooks/useTheme';
import { useDebounce } from './hooks/useDebounce';
import { Sidebar } from './components/Sidebar';
import { TaskListView } from './components/TaskListView';
import { KanbanBoard } from './components/KanbanBoard';
import { TaskModal } from './components/TaskModal';
import { TaskDetailModal } from './components/TaskDetailModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import { Toast } from './components/Toast';
import { DashboardPage } from './pages/DashboardPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const [apiKey, setApiKey] = useState(() => getStoredApiKey());
  const [guest, setGuest] = useState(() => isGuestMode());
  const [keyInput, setKeyInput] = useState('');
  const [keyError, setKeyError] = useState('');
  const [verifyingKey, setVerifyingKey] = useState(false);

  // Navigation & layout
  const [activeNav, setActiveNav] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'kanban'

  // Data state
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    itemsPerPage: 10,
    totalTasks: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [recentTasks, setRecentTasks] = useState([]);
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [overdueTasks, setOverdueTasks] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [serverOnline, setServerOnline] = useState(true);

  // Filters & sorting
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('latest');
  const [page, setPage] = useState(1);

  // UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Modals
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [savingTask, setSavingTask] = useState(false);
  const [detailTask, setDetailTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);
  const [deletingLoading, setDeletingLoading] = useState(false);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [statsRes, recentRes, upcomingRes, overdueRes, pCat, wCat, sCat, oCat] =
        await Promise.all([
          getTaskStats(),
          getTasks({ sort: 'latest', limit: 4, page: 1 }),
          getTasks({ sort: 'dueDate', limit: 10, page: 1 }),
          getOverdueTasks(),
          getTasks({ category: 'Personal', limit: 1, page: 1 }),
          getTasks({ category: 'Work', limit: 1, page: 1 }),
          getTasks({ category: 'Study', limit: 1, page: 1 }),
          getTasks({ category: 'Other', limit: 1, page: 1 }),
        ]);

      setStats(statsRes.data);
      setRecentTasks(recentRes.data || []);
      setUpcomingTasks(
        (upcomingRes.data || [])
          .filter((t) => t.dueDate && t.status !== 'Completed' && new Date(t.dueDate) >= new Date())
          .slice(0, 4)
      );
      setOverdueTasks(overdueRes.data || []);
      setCategoryCounts({
        Personal: pCat.pagination?.totalTasks || 0,
        Work: wCat.pagination?.totalTasks || 0,
        Study: sCat.pagination?.totalTasks || 0,
        Other: oCat.pagination?.totalTasks || 0,
      });
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  const fetchTaskList = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      if (activeNav === 'overdue') {
        const res = await getOverdueTasks();
        setTasks(res.data || []);
        setPagination({
          currentPage: 1,
          itemsPerPage: res.data?.length || 10,
          totalTasks: res.data?.length || 0,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        });
      } else {
        const effectiveStatus = ['Pending', 'In Progress', 'Completed'].includes(activeNav)
          ? activeNav
          : statusFilter;

        const res = await getTasks({
          status: effectiveStatus,
          priority: priorityFilter,
          category: categoryFilter,
          search: debouncedSearch,
          sort: sortBy,
          page,
          limit: viewMode === 'kanban' ? 50 : 10,
        });
        setTasks(res.data || []);
        if (res.pagination) setPagination(res.pagination);
      }
      setServerOnline(true);
    } catch (err) {
      setError(getErrorMessage(err));
      setServerOnline(false);
    } finally {
      setLoading(false);
    }
  }, [activeNav, statusFilter, priorityFilter, categoryFilter, debouncedSearch, sortBy, page, viewMode]);

  useEffect(() => {
    checkServerHealth()
      .then(() => setServerOnline(true))
      .catch(() => setServerOnline(false));
  }, []);

  useEffect(() => {
    if (!apiKey && !guest) return;
    if (activeNav === 'dashboard') {
      fetchDashboardData();
    } else if (activeNav !== 'settings') {
      fetchTaskList();
    }
  }, [apiKey, guest, activeNav, fetchDashboardData, fetchTaskList]);

  const handleContinueAsGuest = () => {
    clearStoredApiKey();
    setApiKey('');
    setGuestMode(true);
    setGuest(true);
  };

  const handleUnlock = async (e) => {
    e.preventDefault();
    if (!keyInput.trim()) {
      setKeyError('Please enter your API key.');
      return;
    }
    setVerifyingKey(true);
    setKeyError('');
    setStoredApiKey(keyInput.trim());
    try {
      await getTaskStats();
      setApiKey(keyInput.trim());
      setKeyInput('');
    } catch (err) {
      clearStoredApiKey();
      setKeyError(getErrorMessage(err));
    } finally {
      setVerifyingKey(false);
    }
  };

  const handleLock = () => {
    clearStoredApiKey();
    setGuestMode(false);
    setApiKey('');
    setGuest(false);
    setError('');
  };

  const handleNavigate = (navId, optionalCategory = '') => {
    setActiveNav(navId);
    setPage(1);
    if (optionalCategory) {
      setCategoryFilter(optionalCategory);
    } else if (navId !== 'categories') {
      setCategoryFilter('');
    }
    if (!['Pending', 'In Progress', 'Completed'].includes(navId)) {
      setStatusFilter('');
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('');
    setPriorityFilter('');
    setCategoryFilter('');
    setSortBy('latest');
    setPage(1);
  };

  const refreshAll = async () => {
    await Promise.all([fetchDashboardData(), activeNav !== 'dashboard' ? fetchTaskList() : Promise.resolve()]);
  };

  const handleSaveTask = async (payload) => {
    setSavingTask(true);
    try {
      if (editingTask) {
        await updateTask(editingTask._id, payload);
        showToast('Task updated successfully');
      } else {
        await createTask(payload);
        showToast('Task created successfully');
      }
      setTaskModalOpen(false);
      setEditingTask(null);
      await refreshAll();
    } catch (err) {
      throw new Error(getErrorMessage(err));
    } finally {
      setSavingTask(false);
    }
  };

  const handleViewTask = async (id) => {
    try {
      const res = await getTaskById(id);
      setDetailTask(res.data);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateTask(id, { status: newStatus });
      showToast(`Status updated to ${newStatus}`);
      await refreshAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    setDeletingLoading(true);
    try {
      await deleteTask(deletingTask._id);
      showToast('Task deleted successfully');
      setDeletingTask(null);
      setDetailTask(null);
      await refreshAll();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setDeletingLoading(false);
    }
  };

  const isTaskView = !['dashboard', 'settings'].includes(activeNav);

  if (!apiKey && !guest) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F7FC] dark:bg-slate-950 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 p-6 sm:p-8 shadow-lg space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">TaskFlow Access</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter your API key to access the Task Management System
              </p>
            </div>
          </div>

          {keyError && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200 dark:border-red-800 text-sm text-red-700 dark:text-red-300">
              {keyError}
            </div>
          )}

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label htmlFor="api-key-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                API Key
              </label>
              <input
                id="api-key-input"
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="Paste your x-api-key"
                className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-600"
                required
              />
            </div>
            <button
              type="submit"
              disabled={verifyingKey}
              className="w-full py-2.5 rounded-xl bg-purple-700 text-white text-sm font-medium hover:bg-purple-800 disabled:opacity-60 transition-colors"
            >
              {verifyingKey ? 'Verifying...' : 'Unlock Workspace'}
            </button>
          </form>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-purple-100 dark:border-slate-800" />
            <span className="shrink mx-3 text-xs text-slate-400">or</span>
            <div className="flex-grow border-t border-purple-100 dark:border-slate-800" />
          </div>

          <button
            type="button"
            onClick={handleContinueAsGuest}
            className="w-full py-2.5 rounded-xl border border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-200 text-sm font-semibold hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors"
          >
            Continue as Guest (Demo Mode)
          </button>
          <p className="text-[11px] text-center text-slate-400">
            Guest mode uses isolated browser storage with sample tasks.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F8F7FC] dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleNavigate}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 px-4 sm:px-6 bg-white dark:bg-slate-900 border-b border-purple-100 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-medium">
              <span
                className={`w-2 h-2 rounded-full ${
                  serverOnline ? 'bg-emerald-500' : 'bg-red-500'
                }`}
              />
              <span className="text-slate-500 dark:text-slate-400 hidden sm:inline">
                {guest
                  ? 'Demo Mode (Guest)'
                  : serverOnline
                  ? 'API Connected'
                  : 'API Disconnected'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl border border-purple-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleLock}
              title="Lock workspace"
              aria-label="Lock workspace"
              className="p-2 rounded-xl border border-purple-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800"
            >
              <LogOut className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-purple-700 text-white text-sm font-medium hover:bg-purple-800 shadow-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Task</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {error && (
            <div className="mb-5 p-4 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-sm text-red-700 dark:text-red-300">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={refreshAll}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 text-white text-xs font-medium hover:bg-red-700 shrink-0"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          )}

          {activeNav === 'dashboard' && (
            <DashboardPage
              stats={stats}
              recentTasks={recentTasks}
              upcomingTasks={upcomingTasks}
              overdueTasks={overdueTasks}
              categoryCounts={categoryCounts}
              onQuickCreate={() => {
                setEditingTask(null);
                setTaskModalOpen(true);
              }}
              onViewTask={handleViewTask}
              onNavigate={handleNavigate}
            />
          )}

          {activeNav === 'settings' && <SettingsPage theme={theme} setTheme={setTheme} />}

          {isTaskView && (
            <div className="space-y-5">
              {/* Page Title & View Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 dark:text-white capitalize">
                    {activeNav === 'all'
                      ? 'All Tasks'
                      : activeNav === 'overdue'
                      ? 'Overdue Tasks'
                      : activeNav === 'categories'
                      ? 'Tasks by Category'
                      : `${activeNav} Tasks`}
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {pagination.totalTasks} matching task(s)
                  </p>
                </div>

                {activeNav !== 'overdue' && (
                  <div className="inline-flex p-1 rounded-xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 self-start">
                    <button
                      type="button"
                      onClick={() => setViewMode('list')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        viewMode === 'list'
                          ? 'bg-purple-700 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <LayoutList className="w-4 h-4" /> List
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('kanban')}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        viewMode === 'kanban'
                          ? 'bg-purple-700 text-white'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-purple-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Kanban className="w-4 h-4" /> Kanban
                    </button>
                  </div>
                )}
              </div>

              {/* Search, Filters & Sorting */}
              {activeNav !== 'overdue' && (
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
                  <div className="relative lg:col-span-2">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setPage(1);
                      }}
                      placeholder="Search tasks by title..."
                      aria-label="Search tasks by title"
                      className="w-full pl-9 pr-3 py-2 rounded-xl border border-purple-200 dark:border-slate-700 bg-purple-50/30 dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                    />
                  </div>

                  {!['Pending', 'In Progress', 'Completed'].includes(activeNav) && (
                    <select
                      aria-label="Filter by status"
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value);
                        setPage(1);
                      }}
                      className="px-3 py-2 rounded-xl border border-purple-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                    >
                      <option value="">All Statuses</option>
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  )}

                  <select
                    aria-label="Filter by priority"
                    value={priorityFilter}
                    onChange={(e) => {
                      setPriorityFilter(e.target.value);
                      setPage(1);
                    }}
                    className="px-3 py-2 rounded-xl border border-purple-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="">All Priorities</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>

                  <select
                    aria-label="Filter by category"
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setPage(1);
                    }}
                    className="px-3 py-2 rounded-xl border border-purple-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                  >
                    <option value="">All Categories</option>
                    <option value="Personal">Personal</option>
                    <option value="Work">Work</option>
                    <option value="Study">Study</option>
                    <option value="Other">Other</option>
                  </select>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label="Sort tasks"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setPage(1);
                      }}
                      className="flex-1 px-3 py-2 rounded-xl border border-purple-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
                    >
                      <option value="latest">Latest First</option>
                      <option value="oldest">Oldest First</option>
                      <option value="dueDate">Due Date</option>
                    </select>
                    <button
                      type="button"
                      onClick={handleClearFilters}
                      title="Clear all filters"
                      aria-label="Clear all filters"
                      className="p-2 rounded-xl border border-purple-200 dark:border-slate-700 text-slate-500 hover:bg-purple-50 dark:hover:bg-slate-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* Task Content */}
              {loading ? (
                <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 text-center text-sm text-slate-500">
                  Loading tasks...
                </div>
              ) : tasks.length === 0 ? (
                <div className="p-12 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 text-center space-y-3">
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    No tasks match your current view.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingTask(null);
                      setTaskModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-700 text-white text-sm font-medium hover:bg-purple-800"
                  >
                    <Plus className="w-4 h-4" /> Create Task
                  </button>
                </div>
              ) : viewMode === 'kanban' && activeNav !== 'overdue' ? (
                <KanbanBoard
                  tasks={tasks}
                  onStatusChange={handleStatusChange}
                  onView={handleViewTask}
                  onEdit={(task) => {
                    setEditingTask(task);
                    setTaskModalOpen(true);
                  }}
                  onDelete={(task) => setDeletingTask(task)}
                />
              ) : (
                <TaskListView
                  tasks={tasks}
                  onView={handleViewTask}
                  onEdit={(task) => {
                    setEditingTask(task);
                    setTaskModalOpen(true);
                  }}
                  onDelete={(task) => setDeletingTask(task)}
                />
              )}

              {/* Pagination */}
              {activeNav !== 'overdue' && viewMode === 'list' && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between px-2">
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!pagination.hasPreviousPage}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-purple-200 dark:border-slate-700 text-xs font-medium disabled:opacity-40 hover:bg-purple-50 dark:hover:bg-slate-800"
                    >
                      <ChevronLeft className="w-4 h-4" /> Previous
                    </button>
                    <button
                      type="button"
                      disabled={!pagination.hasNextPage}
                      onClick={() => setPage((p) => p + 1)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-purple-200 dark:border-slate-700 text-xs font-medium disabled:opacity-40 hover:bg-purple-50 dark:hover:bg-slate-800"
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      <TaskModal
        open={taskModalOpen}
        task={editingTask}
        loading={savingTask}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
      />

      <TaskDetailModal
        task={detailTask}
        onClose={() => setDetailTask(null)}
        onEdit={(task) => {
          setDetailTask(null);
          setEditingTask(task);
          setTaskModalOpen(true);
        }}
        onDelete={(task) => setDeletingTask(task)}
      />

      <ConfirmDialog
        open={Boolean(deletingTask)}
        title="Delete Task"
        message={`Are you sure you want to delete "${deletingTask?.title}"? This action cannot be undone.`}
        loading={deletingLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
