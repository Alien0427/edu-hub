const express = require('express');
const { createCheckoutSession } = require('../controllers/paymentController');
const { protect, authorize } = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/create-checkout-session', protect, authorize('Student'), createCheckoutSession);

module.exports = router;
