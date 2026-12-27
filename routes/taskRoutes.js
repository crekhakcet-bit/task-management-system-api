import express from 'express';
import {
  createTask,
  getAllTasks,
  getTaskStats,
  getOverdueTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';
import {
  validateObjectId,
  validateCreateTask,
  validateUpdateTask,
  validateTaskQuery,
} from '../middleware/validationMiddleware.js';

const router = express.Router();

router.route('/').post(validateCreateTask, createTask).get(validateTaskQuery, getAllTasks);
router.get('/stats', getTaskStats);
router.get('/overdue', getOverdueTasks);
router
  .route('/:id')
  .get(validateObjectId, getTaskById)
  .patch(validateObjectId, validateUpdateTask, updateTask)
  .delete(validateObjectId, deleteTask);

export default router;
