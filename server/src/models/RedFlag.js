const mongoose = require('mongoose');

const RedFlagSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  type: { type: String, required: true },
  severity: { type: String, enum: ['high', 'critical'], default: 'high' },
  message: { type: String, required: true },
  triggeredAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('RedFlag', RedFlagSchema);
