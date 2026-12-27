import Task from '../models/taskModel.js';

// Escape special regex characters in search input
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Create a new task
export const createTask = async (req, res, next) => {
  try {
    const task = await Task.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve all tasks with filtering, search, and sorting
export const getAllTasks = async (req, res, next) => {
  try {
    const { status, priority, search, sort } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search && search.trim() !== '') {
      const safePattern = escapeRegex(search.trim());
      filter.title = { $regex: safePattern, $options: 'i' };
    }

    let tasks;
    if (sort === 'dueDate') {
      // Sort tasks with deadlines first (ascending), then tasks without deadlines
      tasks = await Task.aggregate([
        { $match: filter },
        {
          $addFields: {
            hasDueDate: { $cond: [{ $eq: ['$dueDate', null] }, 1, 0] },
          },
        },
        { $sort: { hasDueDate: 1, dueDate: 1, createdAt: -1 } },
        { $project: { hasDueDate: 0 } },
      ]);
    } else {
      const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
      tasks = await Task.find(filter).sort(sortOrder);
    }

    res.status(200).json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: tasks,
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve task statistics from MongoDB
export const getTaskStats = async (req, res, next) => {
  try {
    const [total, pending, inProgress, completed] = await Promise.all([
      Task.countDocuments(),
      Task.countDocuments({ status: 'Pending' }),
      Task.countDocuments({ status: 'In Progress' }),
      Task.countDocuments({ status: 'Completed' }),
    ]);

    res.status(200).json({
      success: true,
      message: 'Task statistics retrieved successfully',
      data: {
        total,
        pending,
        inProgress,
        completed,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Retrieve a single task by ID
export const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }
    res.status(200).json({
      success: true,
      message: 'Task retrieved successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// Update a task partially
export const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }
    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// Delete a task
export const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }
    res.status(200).json({
      success: true,
      message: 'Task deleted successfully',
      data: task,
    });
  } catch (error) {
    next(error);
  }
};
