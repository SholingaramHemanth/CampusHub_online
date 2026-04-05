const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, enum: ['academic', 'cultural', 'sports', 'technical', 'workshop', 'seminar', 'other'], default: 'other' },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  organizerName: { type: String, required: true },
  date: { type: Date, required: true },
  endDate: { type: Date },
  venue: { type: String, required: true },
  maxParticipants: { type: Number, default: 100 },
  registeredParticipants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  attendees: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    checkedInAt: { type: Date, default: Date.now },
    certificateIssued: { type: Boolean, default: false }
  }],
  qrCode: { type: String },
  qrSecret: { type: String },
  banner: { type: String, default: '' },
  tags: [{ type: String }],
  isPublished: { type: Boolean, default: true },
  status: { type: String, enum: ['upcoming', 'ongoing', 'completed', 'cancelled'], default: 'upcoming' },
}, { timestamps: true });

eventSchema.virtual('attendanceCount').get(function() {
  return this.attendees.length;
});

eventSchema.virtual('registrationCount').get(function() {
  return this.registeredParticipants.length;
});

module.exports = mongoose.model('Event', eventSchema);
