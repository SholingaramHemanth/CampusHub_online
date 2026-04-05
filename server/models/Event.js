const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['workshop', 'seminar', 'hackathon', 'cultural', 'sports', 'conference', 'other'],
    default: 'other'
  },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  organizerName: { type: String },
  venue: { type: String, required: true },
  date: { type: Date, required: true },
  endDate: { type: Date },
  maxAttendees: { type: Number, default: 100 },
  registrationDeadline: { type: Date },
  banner: { type: String, default: '' },
  tags: [{ type: String }],
  isPublished: { type: Boolean, default: true },
  qrCode: { type: String },
  checkInCode: { type: String, default: () => uuidv4() },
  attendees: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registeredAt: { type: Date, default: Date.now },
    checkedIn: { type: Boolean, default: false },
    checkedInAt: { type: Date },
    certificateIssued: { type: Boolean, default: false }
  }],
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming'
  }
}, { timestamps: true });

eventSchema.virtual('attendeeCount').get(function () {
  return this.attendees.length;
});

eventSchema.virtual('checkedInCount').get(function () {
  return this.attendees.filter(a => a.checkedIn).length;
});

module.exports = mongoose.model('Event', eventSchema);
