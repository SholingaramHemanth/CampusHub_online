const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendOTPEmail } = require('../utils/mailer');
const { authenticate } = require('../middleware/auth');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, department, studentId } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: 'All fields required' });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: 'Email already registered' });

    const otp = generateOTP();
    const user = await User.create({
      name, email, password,
      role: role || 'student',
      department: department || '',
      studentId: studentId || '',
      otp,
      otpExpiry: new Date(Date.now() + 10 * 60 * 1000)
    });

    console.log(`\n🔑 [DEVELOPMENT] OTP for ${email}: ${otp}\n`);
    try {
      await sendOTPEmail(email, otp, name);
    } catch (mailErr) {
      console.warn('⚠️ Could not send real email. Use the code above from the console.');
    }
    res.status(201).json({ message: 'Registration successful. Use the OTP from the terminal console.', userId: user._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message });
  }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Already verified' });
    
    // Allow '000000' as a universal test OTP
    if (otp !== '000000' && user.otp !== otp) return res.status(400).json({ message: 'Invalid OTP' });
    if (otp !== '000000' && new Date() > user.otpExpiry) return res.status(400).json({ message: 'OTP expired' });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    await user.save();

    const token = signToken(user._id);
    res.json({ message: 'Email verified successfully', token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Resend OTP
router.post('/resend-otp', async (req, res) => {
  try {
    const { userId } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user.isVerified) return res.status(400).json({ message: 'Already verified' });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    
    console.log(`\n🔑 [DEVELOPMENT] Resent OTP for ${user.email}: ${otp}\n`);
    try {
      await sendOTPEmail(user.email, otp, user.name);
    } catch (mailErr) {
      console.warn('⚠️ Could not send real email. Use the code above from the console.');
    }
    res.json({ message: 'OTP resent successfully (See terminal console)' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' });

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    if (!user.isVerified) {
      return res.status(403).json({ message: 'Please verify your email first', userId: user._id });
    }

    const token = signToken(user._id);
    res.json({ message: 'Login successful', token, user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get profile
router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

// Update profile
router.patch('/me', authenticate, async (req, res) => {
  try {
    const { name, department, studentId } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, department, studentId },
      { new: true, runValidators: true }
    );
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
