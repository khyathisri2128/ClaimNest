const Customer = require('../models/Customer');
const Agent = require('../models/Agent');
const Admin = require('../models/Admin');
const OTP = require('../models/OTP');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/sendEmail');

// Helper to generate access token (15 mins)
const generateAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '15m' });
};

// Helper to generate refresh token (7 days)
const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH, { expiresIn: '7d' });
};

// Standalone Helper to send OTP (fixes the 'this' scoping error)
const sendOTPCode = async (email) => {
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  await OTP.create({ email, otp: otpCode });

  console.log(`[DEVELOPMENT] Generated OTP Code for ${email}: ${otpCode}`);

  const message = `Your OTP for ClaimNest is ${otpCode}. It is valid for 5 minutes.`;
  try {
    await sendEmail({ email, subject: 'ClaimNest OTP Verification', message });
  } catch (err) {
    console.error(`Failed to send email OTP to ${email}: ${err.message}. Use console code above.`);
  }
};

// Register Customer
exports.registerCustomer = async (req, res) => {
  const { name, email, password, phone } = req.body;
  try {
    const userExists = await Customer.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'Customer already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await Customer.create({
      name, email, password: hashedPassword, phone
    });

    await sendOTPCode(email);
    res.status(201).json({ message: 'Registration successful. Please verify OTP sent to your email.' });
  } catch (error) {
    console.error("Registration Error (Customer):", error);
    res.status(500).json({ message: error.message });
  }
};

// Register Agent
exports.registerAgent = async (req, res) => {
  const { name, email, password, employeeId } = req.body;
  try {
    const userExists = await Agent.findOne({ email });
    if (userExists) return res.status(400).json({ message: 'Agent already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newAgent = await Agent.create({
      name, email, password: hashedPassword, employeeId, isVerified: true
    });

    res.status(201).json({ message: 'Agent registered successfully.' });
  } catch (error) {
    console.error("Registration Error (Agent):", error);
    res.status(500).json({ message: error.message });
  }
};

// Send OTP Export (if needed externally)
exports.sendOTP = async (email) => {
  await sendOTPCode(email);
};

// Request new OTP
exports.requestNewOTP = async (req, res) => {
  const { email } = req.body;
  try {
    await OTP.deleteMany({ email }); // Delete old OTPs
    await sendOTPCode(email);
    res.status(200).json({ message: 'New OTP sent successfully' });
  } catch (error) {
    console.error("Resend OTP Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Verify OTP (Dual Tokens issued here)
exports.verifyOTP = async (req, res) => {
  const { email, otp } = req.body;
  try {
    const validOTP = await OTP.findOne({ email, otp });
    if (!validOTP) return res.status(400).json({ message: 'Invalid or expired OTP' });

    let user = await Customer.findOne({ email });
    if (!user) user = await Agent.findOne({ email });
    if (!user) user = await Admin.findOne({ email });

    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isVerified = true;
    await user.save();
    
    await OTP.deleteMany({ email }); // Clear OTP after success

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken: generateAccessToken(user._id),
      refreshToken: generateRefreshToken(user._id)
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Login (Checks credentials)
exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    let user = await Customer.findOne({ email });
    if (!user) user = await Agent.findOne({ email });
    if (!user) user = await Admin.findOne({ email });

    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    // If user is an Agent, require Employee ID verification
    if (user.role === 'Agent') {
      return res.status(200).json({
        empIdRequired: true,
        email,
        message: 'Credentials valid. Please enter your Employee ID.'
      });
    }

    // If user is not verified, require OTP verification
    if (!user.isVerified) {
      await OTP.deleteMany({ email }); // clear previous OTPs
      await sendOTPCode(email);
      return res.status(200).json({
        otpRequired: true,
        email,
        message: 'Account not verified. OTP has been sent to your email.'
      });
    }

    // Direct login for verified users
    res.status(200).json({
      otpRequired: false,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken: generateAccessToken(user._id),
      refreshToken: generateRefreshToken(user._id),
      message: 'Login successful'
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Verify Agent Employee ID
exports.verifyAgent = async (req, res) => {
  const { email, employeeId } = req.body;
  try {
    const user = await Agent.findOne({ email, employeeId });
    if (!user) return res.status(400).json({ message: 'Invalid Employee ID' });

    // Mark as verified if they weren't
    if (!user.isVerified) {
      user.isVerified = true;
      await user.save();
    }

    res.status(200).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      accessToken: generateAccessToken(user._id),
      refreshToken: generateRefreshToken(user._id),
      message: 'Agent login successful'
    });
  } catch (error) {
    console.error("Verify Agent Error:", error);
    res.status(500).json({ message: error.message });
  }
};

// Refresh Access Token
exports.refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(401).json({ message: 'Refresh token required' });

  try {
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH);
    
    let user = await Customer.findById(decoded.id);
    if (!user) user = await Agent.findById(decoded.id);
    if (!user) user = await Admin.findById(decoded.id);

    if (!user) return res.status(401).json({ message: 'User session invalid' });

    res.status(200).json({
      accessToken: generateAccessToken(user._id),
      refreshToken: generateRefreshToken(user._id) // issue fresh rotation
    });
  } catch (error) {
    console.error("Refresh Token Error:", error);
    res.status(403).json({ message: 'Invalid or expired refresh token' });
  }
};
