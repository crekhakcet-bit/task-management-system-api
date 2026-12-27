import {
  ListTodo,
  Clock,
  Loader,
  CheckCircle2,
  Plus,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { StatusBadge, PriorityBadge, CategoryBadge, formatDate } from '../components/StatusBadges';

export function DashboardPage({
  stats,
  recentTasks,
  upcomingTasks,
  overdueTasks,
  categoryCounts,
  onQuickCreate,
  onViewTask,
  onNavigate,
}) {
  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: ListTodo,
      color: 'text-purple-700 bg-purple-100 dark:bg-purple-900/40 dark:text-purple-300',
    },
    {
      label: 'Pending Tasks',
      value: stats.pending,
      icon: Clock,
      color: 'text-amber-700 bg-amber-100 dark:bg-amber-900/40 dark:text-amber-300',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: Loader,
      color: 'text-blue-700 bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300',
    },
    {
      label: 'Completed Tasks',
      value: stats.completed,
      icon: CheckCircle2,
      color: 'text-emerald-700 bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Overview of your tasks, deadlines, and progress
          </p>
        </div>
        <button
          type="button"
          onClick={onQuickCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-700 text-white text-sm font-medium hover:bg-purple-800 shadow-sm transition-colors self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" /> Quick Create Task
        </button>
      </div>

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-sm flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {card.label}
                </p>
                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                  {card.value}
                </p>
              </div>
              <div className={`p-3 rounded-xl ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Progress + Category Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Task Completion Progress
            </h2>
            <span className="text-sm font-bold text-purple-700 dark:text-purple-400">
              {completionRate}%
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-purple-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-purple-700 transition-all duration-300"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            {stats.completed} of {stats.total} tasks completed
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
            Category Distribution
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['Personal', 'Work', 'Study', 'Other'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onNavigate('categories', cat)}
                className="p-3 rounded-xl bg-purple-50/60 dark:bg-slate-800/60 border border-purple-100 dark:border-slate-700 text-left hover:border-purple-300 dark:hover:border-purple-600 transition-colors"
              >
                <CategoryBadge category={cat} />
                <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {categoryCounts[cat] || 0}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Tasks, Upcoming Deadlines, Overdue Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Tasks
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('all')}
              className="text-xs font-medium text-purple-700 dark:text-purple-400 hover:underline"
            >
              View all
            </button>
          </div>
          {recentTasks.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">No tasks yet.</p>
          ) : (
            <ul className="space-y-2.5">
              {recentTasks.map((task) => (
                <li key={task._id}>
                  <button
                    type="button"
                    onClick={() => onViewTask(task._id)}
                    className="w-full p-3 rounded-xl bg-purple-50/40 dark:bg-slate-800/40 hover:bg-purple-50 dark:hover:bg-slate-800 text-left transition-colors"
                  >
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {task.title}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <StatusBadge status={task.status} />
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Upcoming Deadlines
            </h2>
            <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">No upcoming deadlines.</p>
          ) : (
            <ul className="space-y-2.5">
              {upcomingTasks.map((task) => (
                <li key={task._id}>
                  <button
                    type="button"
                    onClick={() => onViewTask(task._id)}
                    className="w-full p-3 rounded-xl bg-purple-50/40 dark:bg-slate-800/40 hover:bg-purple-50 dark:hover:bg-slate-800 text-left transition-colors"
                  >
                    <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                      {task.title}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Due: {formatDate(task.dueDate)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Overdue Tasks
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('overdue')}
              className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
            >
              View all ({overdueTasks.length})
            </button>
          </div>
          {overdueTasks.length === 0 ? (
            <p className="text-sm text-slate-400 py-4">No overdue tasks.</p>
          ) : (
            <ul className="space-y-2.5">
              {overdueTasks.slice(0, 4).map((task) => (
                <li key={task._id}>
                  <button
                    type="button"
                    onClick={() => onViewTask(task._id)}
                    className="w-full p-3 rounded-xl bg-red-50/60 dark:bg-red-950/20 hover:bg-red-50 dark:hover:bg-red-950/30 border border-red-100 dark:border-red-900/40 text-left transition-colors"
                  >
                    <div className="flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {task.title}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                      Was due: {formatDate(task.dueDate)}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
