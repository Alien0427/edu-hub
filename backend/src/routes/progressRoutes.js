const express = require('express');
const { updateLessonProgress } = require('../controllers/progressController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Student only route
router.post('/:lessonId', protect, authorize('Student'), updateLessonProgress);

module.exports = router;
