const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const Certificate = require('../models/Certificate');
const { protect } = require('../middleware/auth');

// GET /api/certificates/my - Get my certificates
router.get('/my', protect, async (req, res) => {
  try {
    const certs = await Certificate.find({ user: req.user._id })
      .populate('event', 'title date category venue')
      .sort({ issuedAt: -1 });
    res.json({ success: true, certificates: certs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/certificates/verify/:certId - Verify certificate (public)
router.get('/verify/:certId', async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certificateId: req.params.certId })
      .populate('user', 'name email')
      .populate('event', 'title date venue organizerName');
    if (!cert) return res.status(404).json({ success: false, message: 'Certificate not found or invalid' });
    res.json({ success: true, valid: true, certificate: cert });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/certificates/:certId/download - Download PDF
router.get('/:certId/download', protect, async (req, res) => {
  try {
    const cert = await Certificate.findOne({ certificateId: req.params.certId, user: req.user._id });
    if (!cert) return res.status(404).json({ success: false, message: 'Certificate not found' });

    const doc = new PDFDocument({ size: 'A4', layout: 'landscape', margin: 0 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="certificate-${cert.certificateId}.pdf"`);
    doc.pipe(res);

    // Background
    doc.rect(0, 0, 842, 595).fill('#0f0f1a');
    // Border gradient effect (simulated with rectangles)
    doc.rect(20, 20, 802, 555).lineWidth(2).stroke('#6366f1');
    doc.rect(28, 28, 786, 539).lineWidth(1).stroke('#8b5cf6');

    // Header
    doc.fontSize(14).fillColor('#818cf8').font('Helvetica').text('CAMPUS HUB', 0, 60, { align: 'center', characterSpacing: 8 });
    doc.fontSize(10).fillColor('#64748b').text('Event Transparency Platform', 0, 82, { align: 'center' });

    // Title
    doc.fontSize(36).fillColor('#ffffff').font('Helvetica-Bold').text('CERTIFICATE OF PARTICIPATION', 0, 130, { align: 'center' });

    // Decorative line
    doc.moveTo(200, 178).lineTo(642, 178).lineWidth(1).stroke('#6366f1');

    // Body
    doc.fontSize(14).fillColor('#94a3b8').font('Helvetica').text('This is to certify that', 0, 200, { align: 'center' });
    doc.fontSize(32).fillColor('#818cf8').font('Helvetica-Bold').text(cert.userName, 0, 225, { align: 'center' });
    doc.fontSize(14).fillColor('#94a3b8').font('Helvetica').text('has successfully participated in', 0, 270, { align: 'center' });
    doc.fontSize(22).fillColor('#ffffff').font('Helvetica-Bold').text(cert.eventTitle, 0, 295, { align: 'center' });
    doc.fontSize(12).fillColor('#64748b').font('Helvetica').text(`Held on ${new Date(cert.eventDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, 0, 330, { align: 'center' });

    // Footer line
    doc.moveTo(200, 420).lineTo(642, 420).lineWidth(1).stroke('#6366f1');

    // Certificate ID & verification
    doc.fontSize(9).fillColor('#475569').text(`Certificate ID: ${cert.certificateId}`, 0, 435, { align: 'center' });
    doc.fontSize(9).fillColor('#475569').text(`Issued on: ${new Date(cert.issuedAt).toLocaleDateString()}`, 0, 450, { align: 'center' });
    doc.fontSize(9).fillColor('#6366f1').text('Verify at: campus-hub.app/verify-certificate/' + cert.certificateId, 0, 465, { align: 'center' });

    // Corner decorations (stars/diamonds)
    const corners = [[50, 50], [792, 50], [50, 545], [792, 545]];
    corners.forEach(([x, y]) => {
      doc.circle(x, y, 8).fill('#6366f1');
      doc.circle(x, y, 4).fill('#818cf8');
    });

    doc.end();
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
