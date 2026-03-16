const express = require('express');
const { createCourse, getCourses, getCourseById, updateCourse, deleteCourse } = require('../controllers/courseController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public / Authenticated Routes
router.get('/', getCourses);
router.get('/:id', getCourseById);

// Instructor / Admin Only Routes
router.post('/', protect, authorize('Instructor', 'Admin'), createCourse);
router.put('/:id', protect, authorize('Instructor', 'Admin'), updateCourse);
router.delete('/:id', protect, authorize('Instructor', 'Admin'), deleteCourse);

module.exports = router;
