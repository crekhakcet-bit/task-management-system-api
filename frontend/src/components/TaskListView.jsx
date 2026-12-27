import { Pencil, Trash2, Eye, AlertCircle } from 'lucide-react';
import {
  StatusBadge,
  PriorityBadge,
  CategoryBadge,
  formatDate,
  isTaskOverdue,
} from './StatusBadges';

export function TaskListView({ tasks, onView, onEdit, onDelete }) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-purple-100 dark:border-slate-800 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-purple-100 dark:border-slate-800 bg-purple-50/60 dark:bg-slate-800/50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <th className="py-3.5 px-4">Task</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Priority</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Due Date</th>
              <th className="py-3.5 px-4">Created</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-purple-50 dark:divide-slate-800 text-sm">
            {tasks.map((task) => {
              const overdue = isTaskOverdue(task);
              return (
                <tr
                  key={task._id}
                  className={`transition-colors hover:bg-purple-50/40 dark:hover:bg-slate-800/40 ${
                    overdue ? 'bg-red-50/40 dark:bg-red-950/15' : ''
                  }`}
                >
                  <td className="py-3.5 px-4 max-w-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onView(task._id)}
                        className="font-medium text-slate-900 dark:text-white hover:text-purple-700 dark:hover:text-purple-400 text-left truncate"
                      >
                        {task.title}
                      </button>
                      {overdue && (
                        <span
                          title="Overdue"
                          className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 shrink-0"
                        >
                          <AlertCircle className="w-3.5 h-3.5" /> Overdue
                        </span>
                      )}
                    </div>
                    {task.description && (
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <StatusBadge status={task.status} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <PriorityBadge priority={task.priority} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <CategoryBadge category={task.category} />
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                    {formatDate(task.dueDate)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(task.createdAt)}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onView(task._id)}
                        aria-label={`View ${task.title}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-slate-800"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(task)}
                        aria-label={`Edit ${task.title}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-slate-800"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(task)}
                        aria-label={`Delete ${task.title}`}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
