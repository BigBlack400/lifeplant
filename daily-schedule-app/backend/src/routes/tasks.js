const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { 
  getTasks, 
  getTask, 
  createTask, 
  updateTask, 
  deleteTask, 
  getTaskAnalytics,
  shareTask 
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

// Validation rules for task creation/update
const taskValidation = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 100 }).withMessage('Title cannot exceed 100 characters'),
  body('description').optional().isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('category').optional().isIn(['work', 'personal', 'study', 'health', 'other']),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('dueDate').optional().isISO8601().withMessage('Please provide a valid date')
];

router.use(protect); // All routes require authentication

router.route('/')
  .get(getTasks)
  .post(taskValidation, createTask);

router.get('/analytics', getTaskAnalytics);

router.route('/:id')
  .get(getTask)
  .put(taskValidation, updateTask)
  .delete(deleteTask);

router.post('/:id/share', shareTask);

module.exports = router;
