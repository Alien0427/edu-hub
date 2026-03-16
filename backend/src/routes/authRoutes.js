const express = require('express');
const { register, login, getProfile } = require('../controllers/authController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/profile', protect, getProfile);

// Example of admin-only route
router.get('/admin-data', protect, authorize('Admin'), (req, res) => {
    res.json({ message: 'Welcome to the admin dashboard!' });
});

module.exports = router;
