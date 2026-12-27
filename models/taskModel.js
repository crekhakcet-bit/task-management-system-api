import mongoose from 'mongoose';

export const TASK_STATUSES = ['Pending', 'In Progress', 'Completed'];
export const TASK_PRIORITIES = ['Low', 'Medium', 'High'];
export const TASK_CATEGORIES = ['Personal', 'Work', 'Study', 'Other'];

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      minlength: [1, 'Task title cannot be empty'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: TASK_STATUSES,
        message: 'Status must be Pending, In Progress, or Completed',
      },
      default: 'Pending',
    },
    priority: {
      type: String,
      enum: {
        values: TASK_PRIORITIES,
        message: 'Priority must be Low, Medium, or High',
      },
      default: 'Medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    category: {
      type: String,
      enum: {
        values: TASK_CATEGORIES,
        message: 'Category must be Personal, Work, Study, or Other',
      },
      default: 'Other',
    },
  },
  {
    timestamps: true,
    collection: 'tasks',
  }
);

const Task = mongoose.model('Task', taskSchema);

export default Task;
