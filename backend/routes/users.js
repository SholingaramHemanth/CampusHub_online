const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Event = require('../models/Event');
const { protect } = require('../middleware/auth');

// GET /api/users/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select('-password -otp -otpExpiry')
      .populate('registeredEvents', 'title date venue status')
      .populate('attendedEvents', 'title date venue status')
      .populate('certificates');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/users/profile
router.put('/profile', protect, async (req, res) => {
  try {
    const { name, department } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id, { name, department }, { new: true }
    ).select('-password -otp -otpExpiry');
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/users/dashboard-stats
router.get('/dashboard-stats', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('registeredEvents attendedEvents certificates');
    const stats = {
      registeredEvents: user.registeredEvents.length,
      attendedEvents: user.attendedEvents.length,
      certificates: user.certificates.length,
    };
    if (req.user.role === 'organizer') {
      const myEvents = await Event.find({ organizer: req.user._id });
      stats.createdEvents = myEvents.length;
      stats.totalAttendees = myEvents.reduce((sum, e) => sum + e.attendees.length, 0);
      stats.totalRegistrations = myEvents.reduce((sum, e) => sum + e.registeredParticipants.length, 0);
    }
    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
