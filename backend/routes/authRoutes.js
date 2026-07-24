const express = require('express');
const router = express.Router();
const { 
  registerCustomer, 
  registerAgent,
  verifyOTP, 
  requestNewOTP, 
  login, 
  refresh,
  verifyAgent
} = require('../controllers/authController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.post('/register', registerCustomer);
router.post('/register-agent', protect, authorize('Admin'), registerAgent);
router.post('/login', login);
router.post('/verify-otp', verifyOTP);
router.post('/verify-agent', verifyAgent);
router.post('/resend-otp', requestNewOTP);
router.post('/refresh', refresh);

module.exports = router;
