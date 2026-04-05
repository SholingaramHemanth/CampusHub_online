const express = require('express');
const router = express.Router();
const Event = require('../models/Event');
const User = require('../models/User');
const { authenticate, requireRole } = require('../middleware/auth');

// Register for event
router.post('/register/:eventId', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.status === 'cancelled') return res.status(400).json({ message: 'Event is cancelled' });
    if (event.attendees.length >= event.maxAttendees) return res.status(400).json({ message: 'Event is full' });

    const alreadyRegistered = event.attendees.find(a => a.user?.toString() === req.user._id.toString());
    if (alreadyRegistered) return res.status(400).json({ message: 'Already registered' });

    if (event.registrationDeadline && new Date() > event.registrationDeadline) {
      return res.status(400).json({ message: 'Registration deadline passed' });
    }

    event.attendees.push({ user: req.user._id });
    await event.save();

    await User.findByIdAndUpdate(req.user._id, { $addToSet: { eventsAttended: event._id } });

    res.json({ message: 'Registered successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Unregister
router.delete('/register/:eventId', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    event.attendees = event.attendees.filter(a => a.user?.toString() !== req.user._id.toString());
    await event.save();
    await User.findByIdAndUpdate(req.user._id, { $pull: { eventsAttended: event._id } });

    res.json({ message: 'Unregistered successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// QR Check-in by code
router.post('/checkin/:checkInCode', authenticate, async (req, res) => {
  try {
    const event = await Event.findOne({ checkInCode: req.params.checkInCode });
    if (!event) return res.status(404).json({ message: 'Invalid QR code' });

    const attendee = event.attendees.find(a => a.user?.toString() === req.user._id.toString());
    if (!attendee) return res.status(400).json({ message: 'Not registered for this event' });
    if (attendee.checkedIn) return res.status(400).json({ message: 'Already checked in' });

    attendee.checkedIn = true;
    attendee.checkedInAt = new Date();
    await event.save();

    res.json({ message: 'Check-in successful!', event: { title: event.title, date: event.date } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manual check-in by organizer
router.post('/manual-checkin/:eventId/:userId', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const attendee = event.attendees.find(a => a.user?.toString() === req.params.userId);
    if (!attendee) return res.status(400).json({ message: 'User not registered' });

    attendee.checkedIn = true;
    attendee.checkedInAt = new Date();
    await event.save();

    res.json({ message: 'Checked in successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my attendance history
router.get('/my/history', authenticate, async (req, res) => {
  try {
    const events = await Event.find({ 'attendees.user': req.user._id })
      .populate('organizer', 'name')
      .select('title date venue category status attendees organizer organizerName');

    const history = events.map(e => {
      const attendance = e.attendees.find(a => a.user?.toString() === req.user._id.toString());
      return {
        _id: e._id,
        title: e.title,
        date: e.date,
        venue: e.venue,
        category: e.category,
        status: e.status,
        organizerName: e.organizerName,
        checkedIn: attendance?.checkedIn || false,
        checkedInAt: attendance?.checkedInAt,
        certificateIssued: attendance?.certificateIssued || false
      };
    });

    res.json({ history });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
