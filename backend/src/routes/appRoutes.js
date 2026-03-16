const express = require('express');
const router = express.Router();
const { getCourses, saveCourse, deleteCourse, getInstructorAnalytics, getStudentAnalytics } = require('../controllers/courseController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// Course CRUD — Instructor only
router.get('/courses', protect, authorize('Instructor', 'Admin'), getCourses);
router.post('/courses', protect, authorize('Instructor', 'Admin'), saveCourse);
router.delete('/courses/:id', protect, authorize('Instructor', 'Admin'), deleteCourse);

// Analytics
router.get('/analytics/instructor', protect, authorize('Instructor', 'Admin'), getInstructorAnalytics);
router.get('/analytics/student', protect, authorize('Student'), getStudentAnalytics);

module.exports = router;
