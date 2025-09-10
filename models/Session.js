const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
  therapy: { type: mongoose.Schema.Types.ObjectId, ref: 'Therapy', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  practitioner: { type: mongoose.Schema.Types.ObjectId, ref: 'Practitioner', required: true },
  startAt: { type: Date, required: true },
  endAt: { type: Date, required: true },
  status: { type: String, enum: ['scheduled', 'ongoing', 'completed', 'cancelled'], default: 'scheduled' },
  notes: String,
  remindersSent: { type: Number, default: 0 }
});

module.exports = mongoose.model('Session', SessionSchema);
