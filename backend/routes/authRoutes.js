const express = require('express');
const router = express.Router();
const { 
  registerCustomer, 
  registerAgent,
  verifyOTP, 
  requestNewOTP, 
  login, 
  refresh 
} = require('../controllers/authController');

router.post('/register', registerCustomer);
router.post('/register-agent', registerAgent);
router.post('/login', login);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', requestNewOTP);
router.post('/refresh', refresh);

module.exports = router;
