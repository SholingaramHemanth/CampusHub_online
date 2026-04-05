const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const Event = require('../models/Event');
const { authenticate, requireRole } = require('../middleware/auth');

// Get all published events
router.get('/', authenticate, async (req, res) => {
  try {
    const { category, status, search } = req.query;
    const filter = { isPublished: true };
    if (category) filter.category = category;
    if (status) filter.status = status;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const events = await Event.find(filter)
      .populate('organizer', 'name email')
      .sort({ date: 1 })
      .lean();

    const enriched = events.map(e => ({
      ...e,
      attendeeCount: e.attendees.length,
      checkedInCount: e.attendees.filter(a => a.checkedIn).length,
      isRegistered: e.attendees.some(a => a.user?.toString() === req.user._id.toString())
    }));

    res.json({ events: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single event
router.get('/:id', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email')
      .populate('attendees.user', 'name email studentId department');
    if (!event) return res.status(404).json({ message: 'Event not found' });
    res.json({ event });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create event (organizer only)
router.post('/', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const { title, description, category, venue, date, endDate, maxAttendees, registrationDeadline, tags } = req.body;

    const event = await Event.create({
      title, description, category, venue,
      date: new Date(date),
      endDate: endDate ? new Date(endDate) : undefined,
      maxAttendees: maxAttendees || 100,
      registrationDeadline: registrationDeadline ? new Date(registrationDeadline) : undefined,
      tags: tags || [],
      organizer: req.user._id,
      organizerName: req.user.name
    });

    // Generate QR code
    const checkInUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/checkin/${event.checkInCode}`;
    event.qrCode = await QRCode.toDataURL(checkInUrl);
    await event.save();

    res.status(201).json({ message: 'Event created', event });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update event
router.patch('/:id', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ event: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete event
router.delete('/:id', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await event.deleteOne();
    res.json({ message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get organizer's events
router.get('/my/organized', authenticate, requireRole('organizer', 'admin'), async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
    res.json({ events });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
