import mongoose from 'mongoose';
import {
  TASK_STATUSES,
  TASK_PRIORITIES,
  TASK_CATEGORIES,
} from '../models/taskModel.js';

const ALLOWED_TASK_FIELDS = [
  'title',
  'description',
  'status',
  'priority',
  'dueDate',
  'category',
];

const ALLOWED_SORT_OPTIONS = ['latest', 'oldest', 'dueDate'];

const sendValidationError = (res, message) => {
  return res.status(400).json({
    success: false,
    message,
  });
};

const isValidDateValue = (value) => {
  if (value === null) return true;
  if (typeof value !== 'string' && !(value instanceof Date)) return false;
  if (typeof value === 'string' && value.trim() === '') return false;
  const parsed = new Date(value);
  return !Number.isNaN(parsed.getTime());
};

const validateTaskFields = (body, res) => {
  const keys = Object.keys(body);

  const unsupportedFields = keys.filter((key) => !ALLOWED_TASK_FIELDS.includes(key));
  if (unsupportedFields.length > 0) {
    sendValidationError(
      res,
      `Unsupported field(s): ${unsupportedFields.join(', ')}`
    );
    return false;
  }

  if ('title' in body) {
    if (typeof body.title !== 'string' || body.title.trim().length === 0) {
      sendValidationError(res, 'Task title must be a non-empty string');
      return false;
    }
  }

  if ('description' in body && typeof body.description !== 'string') {
    sendValidationError(res, 'Task description must be a string');
    return false;
  }

  if ('status' in body && !TASK_STATUSES.includes(body.status)) {
    sendValidationError(
      res,
      `Invalid status. Allowed values: ${TASK_STATUSES.join(', ')}`
    );
    return false;
  }

  if ('priority' in body && !TASK_PRIORITIES.includes(body.priority)) {
    sendValidationError(
      res,
      `Invalid priority. Allowed values: ${TASK_PRIORITIES.join(', ')}`
    );
    return false;
  }

  if ('category' in body && !TASK_CATEGORIES.includes(body.category)) {
    sendValidationError(
      res,
      `Invalid category. Allowed values: ${TASK_CATEGORIES.join(', ')}`
    );
    return false;
  }

  if ('dueDate' in body && !isValidDateValue(body.dueDate)) {
    sendValidationError(res, 'Invalid dueDate. Provide a valid date or null');
    return false;
  }

  return true;
};

export const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return sendValidationError(res, 'Invalid task ID format');
  }
  next();
};

export const validateCreateTask = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return sendValidationError(res, 'Request body must be a JSON object');
  }

  if (!('title' in req.body)) {
    return sendValidationError(res, 'Task title is required');
  }

  if (!validateTaskFields(req.body, res)) {
    return;
  }

  next();
};

export const validateUpdateTask = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return sendValidationError(res, 'Request body must be a JSON object');
  }

  if (Object.keys(req.body).length === 0) {
    return sendValidationError(
      res,
      'Update request body cannot be empty'
    );
  }

  if (!validateTaskFields(req.body, res)) {
    return;
  }

  next();
};

export const validateTaskQuery = (req, res, next) => {
  const { status, priority, category, sort, page, limit } = req.query;

  if (status !== undefined && !TASK_STATUSES.includes(status)) {
    return sendValidationError(
      res,
      `Invalid status filter. Allowed values: ${TASK_STATUSES.join(', ')}`
    );
  }

  if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
    return sendValidationError(
      res,
      `Invalid priority filter. Allowed values: ${TASK_PRIORITIES.join(', ')}`
    );
  }

  if (category !== undefined && !TASK_CATEGORIES.includes(category)) {
    return sendValidationError(
      res,
      `Invalid category filter. Allowed values: ${TASK_CATEGORIES.join(', ')}`
    );
  }

  if (sort !== undefined && !ALLOWED_SORT_OPTIONS.includes(sort)) {
    return sendValidationError(
      res,
      `Invalid sort parameter. Allowed values: ${ALLOWED_SORT_OPTIONS.join(', ')}`
    );
  }

  if (page !== undefined) {
    const parsedPage = Number(page);
    if (!Number.isInteger(parsedPage) || parsedPage < 1) {
      return sendValidationError(res, 'Page must be a positive integer');
    }
  }

  if (limit !== undefined) {
    const parsedLimit = Number(limit);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
      return sendValidationError(
        res,
        'Limit must be an integer between 1 and 100'
      );
    }
  }

  next();
};
