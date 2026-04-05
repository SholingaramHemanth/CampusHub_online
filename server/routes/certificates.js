const express = require('express');
const router = express.Router();
let canvasExports;
try {
  canvasExports = require('canvas');
} catch (err) {
  console.error('⚠️ Could not load canvas. Certificate generation will be unavailable.');
}
const { createCanvas, registerFont } = canvasExports || {};

const Event = require('../models/Event');
const { authenticate } = require('../middleware/auth');

// Generate certificate for an event
router.get('/generate/:eventId', authenticate, async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId).populate('organizer', 'name');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const attendee = event.attendees.find(a => a.user?.toString() === req.user._id.toString());
    if (!attendee) return res.status(403).json({ message: 'Not registered for this event' });
    if (!attendee.checkedIn) return res.status(403).json({ message: 'You must check in to get a certificate' });

    // Generate certificate using canvas
    const width = 1200;
    const height = 850;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Background gradient
    const bgGradient = ctx.createLinearGradient(0, 0, width, height);
    bgGradient.addColorStop(0, '#0a0a1a');
    bgGradient.addColorStop(0.5, '#0d0d2b');
    bgGradient.addColorStop(1, '#0a0a1a');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Decorative border
    ctx.strokeStyle = '#6c47ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, width - 60, height - 60);
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 1;
    ctx.strokeRect(40, 40, width - 80, height - 80);

    // Corner decorations
    const corners = [[60, 60], [width - 60, 60], [60, height - 60], [width - 60, height - 60]];
    corners.forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = '#6c47ff';
      ctx.fill();
    });

    // Header accent line
    const headerGrad = ctx.createLinearGradient(100, 0, width - 100, 0);
    headerGrad.addColorStop(0, 'transparent');
    headerGrad.addColorStop(0.5, '#6c47ff');
    headerGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = headerGrad;
    ctx.fillRect(100, 110, width - 200, 2);

    // Title: CERTIFICATE
    ctx.font = 'bold 70px serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('CERTIFICATE', width / 2, 180);

    // Subtitle
    ctx.font = '24px serif';
    ctx.fillStyle = '#00d4ff';
    ctx.letterSpacing = '8px';
    ctx.fillText('OF PARTICIPATION', width / 2, 220);

    // Divider
    ctx.fillStyle = headerGrad;
    ctx.fillRect(100, 245, width - 200, 1);

    // "This is to certify"
    ctx.font = '22px serif';
    ctx.fillStyle = '#aaaacc';
    ctx.fillText('This is to certify that', width / 2, 310);

    // Participant name
    ctx.font = 'bold 56px serif';
    ctx.fillStyle = '#6c47ff';
    ctx.fillText(req.user.name, width / 2, 385);

    // Underline for name
    const nameWidth = ctx.measureText(req.user.name).width;
    ctx.fillStyle = '#6c47ff';
    ctx.fillRect((width - nameWidth) / 2, 400, nameWidth, 2);

    // Body text
    ctx.font = '22px serif';
    ctx.fillStyle = '#aaaacc';
    ctx.fillText('has successfully participated in', width / 2, 455);

    // Event title
    ctx.font = 'bold 36px serif';
    ctx.fillStyle = '#ffffff';
    const eventTitle = event.title.length > 45 ? event.title.substring(0, 45) + '...' : event.title;
    ctx.fillText(eventTitle, width / 2, 510);

    // Date and venue
    ctx.font = '20px monospace';
    ctx.fillStyle = '#888899';
    const eventDate = new Date(event.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    ctx.fillText(`📅 ${eventDate}  •  📍 ${event.venue}`, width / 2, 565);

    // Footer divider
    ctx.fillStyle = headerGrad;
    ctx.fillRect(100, 620, width - 200, 1);

    // Organizer
    ctx.font = '18px serif';
    ctx.fillStyle = '#6666aa';
    ctx.fillText(`Organized by: ${event.organizerName || event.organizer?.name || 'Campus Event Hub'}`, width / 2, 670);

    // Issued date
    ctx.font = '16px monospace';
    ctx.fillStyle = '#444466';
    ctx.fillText(`Issued: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, width / 2, 720);

    // Seal circle
    ctx.beginPath();
    ctx.arc(width / 2, 780, 30, 0, Math.PI * 2);
    ctx.strokeStyle = '#6c47ff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = 'bold 18px sans-serif';
    ctx.fillStyle = '#6c47ff';
    ctx.fillText('✓', width / 2, 786);

    // Mark certificate issued
    attendee.certificateIssued = true;
    await event.save();

    const buffer = canvas.toBuffer('image/png');
    res.set('Content-Type', 'image/png');
    res.set('Content-Disposition', `attachment; filename="certificate-${event.title.replace(/\s+/g, '-')}.png"`);
    res.send(buffer);

  } catch (err) {
    console.error('Certificate error:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
