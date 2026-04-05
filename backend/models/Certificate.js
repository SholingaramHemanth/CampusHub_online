const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const certificateSchema = new mongoose.Schema({
  certificateId: { type: String, default: () => uuidv4(), unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  userName: { type: String, required: true },
  eventTitle: { type: String, required: true },
  eventDate: { type: Date, required: true },
  issuedAt: { type: Date, default: Date.now },
  verificationUrl: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Certificate', certificateSchema);
