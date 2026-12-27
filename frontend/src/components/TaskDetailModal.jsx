import { X, Calendar, Clock, Pencil, Trash2, AlertCircle } from 'lucide-react';
import { StatusBadge, PriorityBadge, CategoryBadge, formatDate, isTaskOverdue } from './StatusBadges';

export function TaskDetailModal({ task, onClose, onEdit, onDelete }) {
  if (!task) return null;

  const overdue = isTaskOverdue(task);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-detail-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-purple-100 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-purple-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <StatusBadge status={task.status} />
            <PriorityBadge priority={task.priority} />
            <CategoryBadge category={task.category} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-purple-50 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <h2 id="task-detail-title" className="text-xl font-semibold text-slate-900 dark:text-white">
              {task.title}
            </h2>
            {overdue && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="w-4 h-4" /> Overdue task
              </p>
            )}
          </div>

          <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-wrap">
            {task.description || 'No description provided.'}
          </p>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-purple-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Due: {formatDate(task.dueDate)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Created: {formatDate(task.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 bg-purple-50/50 dark:bg-slate-800/50 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl border border-purple-200 dark:border-slate-700 text-purple-700 dark:text-purple-300 hover:bg-purple-100/60 dark:hover:bg-slate-800"
          >
            <Pencil className="w-4 h-4" /> Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-xl bg-red-600 text-white hover:bg-red-700"
          >
            <Trash2 className="w-4 h-4" /> Delete
          </button>
        </div>
      </div>
    </div>
  );
}
