import { useState } from 'react';
import { Pencil, Trash2, Calendar, AlertCircle } from 'lucide-react';
import { PriorityBadge, CategoryBadge, formatDate, isTaskOverdue } from './StatusBadges';

const COLUMNS = ['Pending', 'In Progress', 'Completed'];

export function KanbanBoard({ tasks, onStatusChange, onView, onEdit, onDelete }) {
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverCol, setDragOverCol] = useState(null);

  const handleDrop = (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    setDragOverCol(null);
    setDraggedTaskId(null);
    if (!taskId) return;
    const task = tasks.find((t) => t._id === taskId);
    if (task && task.status !== targetStatus) {
      onStatusChange(task._id, targetStatus);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {COLUMNS.map((column) => {
        const columnTasks = tasks.filter((t) => t.status === column);
        const isOver = dragOverCol === column;

        return (
          <div
            key={column}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverCol(column);
            }}
            onDragLeave={() => setDragOverCol(null)}
            onDrop={(e) => handleDrop(e, column)}
            className={`rounded-2xl p-4 border transition-colors min-h-[420px] flex flex-col ${
              isOver
                ? 'bg-purple-100/70 dark:bg-purple-950/40 border-purple-400 dark:border-purple-600'
                : 'bg-purple-50/50 dark:bg-slate-900/60 border-purple-100 dark:border-slate-800'
            }`}
          >
            <div className="flex items-center justify-between mb-3 px-1">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                {column}
              </h3>
              <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-white dark:bg-slate-800 text-purple-700 dark:text-purple-300 border border-purple-100 dark:border-slate-700">
                {columnTasks.length}
              </span>
            </div>

            <div className="space-y-3 flex-1">
              {columnTasks.length === 0 ? (
                <div className="h-24 rounded-xl border border-dashed border-purple-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-400">
                  Drop tasks here
                </div>
              ) : (
                columnTasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  return (
                    <div
                      key={task._id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedTaskId(task._id);
                        e.dataTransfer.setData('text/plain', task._id);
                      }}
                      className={`p-4 rounded-xl bg-white dark:bg-slate-900 border shadow-sm cursor-grab active:cursor-grabbing transition-shadow hover:shadow-md ${
                        overdue
                          ? 'border-red-300 dark:border-red-800'
                          : 'border-purple-100 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onView(task._id)}
                          className="text-sm font-semibold text-slate-900 dark:text-white hover:text-purple-700 dark:hover:text-purple-400 text-left"
                        >
                          {task.title}
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => onEdit(task)}
                            aria-label={`Edit ${task.title}`}
                            className="p-1 rounded-md text-slate-400 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-slate-800"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(task)}
                            aria-label={`Delete ${task.title}`}
                            className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {task.description && (
                        <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                          {task.description}
                        </p>
                      )}

                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <PriorityBadge priority={task.priority} />
                        <CategoryBadge category={task.category} />
                        {overdue && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400">
                            <AlertCircle className="w-3.5 h-3.5" /> Overdue
                          </span>
                        )}
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-purple-50 dark:border-slate-800 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {formatDate(task.dueDate)}
                        </span>

                        <select
                          aria-label={`Change status for ${task.title}`}
                          value={task.status}
                          onChange={(e) => onStatusChange(task._id, e.target.value)}
                          className="text-xs px-2 py-1 rounded-lg border border-purple-200 dark:border-slate-700 bg-purple-50/50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-600"
                        >
                          {COLUMNS.map((statusOption) => (
                            <option key={statusOption} value={statusOption}>
                              {statusOption}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
