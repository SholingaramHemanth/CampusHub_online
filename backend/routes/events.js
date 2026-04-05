const express = require('express');
const router = express.Router();
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const Event = require('../models/Event');
const User = require('../models/User');
const Certificate = require('../models/Certificate');
const { protect, organizerOnly } = require('../middleware/auth');
const { sendCertificateEmail } = require('../utils/email');

// GET /api/events - List all published events
router.get('/', async (req, res) => {
  try {
    const { category, status, search } = req.query;
    let query = { isPublished: true };
    if (category && category !== 'all') query.category = category;
    if (status && status !== 'all') query.status = status;
    if (search) query.title = { $regex: search, $options: 'i' };

    const events = await Event.find(query)
      .populate('organizer', 'name email')
      .sort({ date: 1 })
      .select('-qrSecret');
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/events/:id
router.get('/:id', async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'name email')
      .populate('registeredParticipants', 'name email')
      .select('-qrSecret');
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events - Create event (organizer only)
router.post('/', protect, organizerOnly, async (req, res) => {
  try {
    const { title, description, category, date, endDate, venue, maxParticipants, tags, banner } = req.body;
    const qrSecret = uuidv4();
    const eventId = new require('mongoose').Types.ObjectId();
    const qrData = JSON.stringify({ eventId: eventId.toString(), secret: qrSecret });
    const qrCode = await QRCode.toDataURL(qrData, { width: 300, margin: 2, color: { dark: '#6366f1', light: '#ffffff' } });

    const event = await Event.create({
      _id: eventId, title, description, category, date, endDate, venue,
      maxParticipants: maxParticipants || 100, tags: tags || [],
      banner: banner || '', organizer: req.user._id,
      organizerName: req.user.name, qrCode, qrSecret,
    });
    res.status(201).json({ success: true, event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/events/:id - Update event
router.put('/:id', protect, organizerOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this event' });
    }
    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, event: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/events/:id
router.delete('/:id', protect, organizerOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events/:id/register - Register for event
router.post('/:id/register', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.registeredParticipants.includes(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Already registered for this event' });
    }
    if (event.registeredParticipants.length >= event.maxParticipants) {
      return res.status(400).json({ success: false, message: 'Event is full' });
    }
    event.registeredParticipants.push(req.user._id);
    await event.save();
    await User.findByIdAndUpdate(req.user._id, { $push: { registeredEvents: event._id } });
    res.json({ success: true, message: 'Successfully registered for event!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events/:id/unregister
router.post('/:id/unregister', protect, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    event.registeredParticipants = event.registeredParticipants.filter(p => p.toString() !== req.user._id.toString());
    await event.save();
    await User.findByIdAndUpdate(req.user._id, { $pull: { registeredEvents: event._id } });
    res.json({ success: true, message: 'Successfully unregistered from event' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events/:id/checkin - QR check-in
router.post('/:id/checkin', protect, async (req, res) => {
  try {
    const { qrData } = req.body;
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    let parsedQR;
    try { parsedQR = JSON.parse(qrData); } catch { return res.status(400).json({ success: false, message: 'Invalid QR code' }); }

    if (parsedQR.eventId !== req.params.id || parsedQR.secret !== event.qrSecret) {
      return res.status(400).json({ success: false, message: 'Invalid QR code for this event' });
    }
    const alreadyCheckedIn = event.attendees.find(a => a.user.toString() === req.user._id.toString());
    if (alreadyCheckedIn) return res.status(400).json({ success: false, message: 'Already checked in!' });

    event.attendees.push({ user: req.user._id, checkedInAt: new Date() });
    await event.save();
    await User.findByIdAndUpdate(req.user._id, { $push: { attendedEvents: event._id } });
    res.json({ success: true, message: `Welcome to ${event.title}! Check-in successful.` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/events/:id/issue-certificates - Organizer issues certificates
router.post('/:id/issue-certificates', protect, organizerOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).populate('attendees.user', 'name email');
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    let issued = 0;
    for (const attendee of event.attendees) {
      if (!attendee.certificateIssued && attendee.user) {
        const cert = await Certificate.create({
          user: attendee.user._id, event: event._id,
          userName: attendee.user.name, eventTitle: event.title, eventDate: event.date,
        });
        cert.verificationUrl = `${process.env.FRONTEND_URL}/verify-certificate/${cert.certificateId}`;
        await cert.save();
        await User.findByIdAndUpdate(attendee.user._id, { $push: { certificates: cert._id } });
        attendee.certificateIssued = true;
        issued++;
        try { await sendCertificateEmail(attendee.user.email, attendee.user.name, event.title, cert.certificateId); } catch (e) { console.log('Email error:', e.message); }
      }
    }
    event.status = 'completed';
    await event.save();
    res.json({ success: true, message: `${issued} certificates issued successfully!` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/events/:id/qr - Get QR code (organizer only)
router.get('/:id/qr', protect, organizerOnly, async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.organizer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, qrCode: event.qrCode });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/events/organizer/my-events
router.get('/organizer/my-events', protect, organizerOnly, async (req, res) => {
  try {
    const events = await Event.find({ organizer: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
