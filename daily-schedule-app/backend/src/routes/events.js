const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { 
  getEvents, 
  getEvent, 
  createEvent, 
  updateEvent, 
  deleteEvent,
  respondToEvent
} = require('../controllers/eventController');
const { protect } = require('../middleware/auth');

// Validation rules for event creation/update
const eventValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('startDate').isISO8601().withMessage('Please provide a valid start date'),
  body('endDate').isISO8601().withMessage('Please provide a valid end date'),
  body('location').optional().trim(),
  body('description').optional().isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters')
];

router.use(protect); // All routes require authentication

router.route('/')
  .get(getEvents)
  .post(eventValidation, createEvent);

router.route('/:id')
  .get(getEvent)
  .put(eventValidation, updateEvent)
  .delete(deleteEvent);

router.put('/:id/respond', respondToEvent);

module.exports = router;
