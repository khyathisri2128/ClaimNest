const express = require('express');
const router = express.Router();
const { createInquiry, getInquiries, replyToInquiry } = require('../controllers/inquiryController');
const { protect, authorize } = require('../middlewares/authMiddleware');

// Public route to submit inquiries
router.post('/', createInquiry);

// Protected Agent routes
router.get('/', protect, authorize('Agent'), getInquiries);
router.put('/:id/reply', protect, authorize('Agent'), replyToInquiry);

module.exports = router;
