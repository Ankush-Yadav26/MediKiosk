const mongoose = require('mongoose');

const HistorySessionSchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  language: { type: String, default: 'English' },
  chiefComplaint: { type: String },
  clinicalHistory: { type: Object, default: {} },
  status: { type: String, enum: ['in-progress', 'completed'], default: 'in-progress' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('HistorySession', HistorySessionSchema);
