const express = require('express');
const { getLessonContent, createLesson, updateLesson, deleteLesson } = require('../controllers/lessonController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router({ mergeParams: true }); // Notice we mergeParams so we can grab /modules/:moduleId/lessons if needed

// Student / Instructor View Content
router.get('/:id', protect, getLessonContent);

// Instructor / Admin Only CRUD
// E.g: POST /api/modules/:moduleId/lessons should ideally map to createLesson, but we'll map POST /api/lessons for simplicity
router.post('/module/:moduleId', protect, authorize('Instructor', 'Admin'), createLesson);
router.put('/:id', protect, authorize('Instructor', 'Admin'), updateLesson);
router.delete('/:id', protect, authorize('Instructor', 'Admin'), deleteLesson);

module.exports = router;
