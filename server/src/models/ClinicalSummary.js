const mongoose = require('mongoose');

const ClinicalSummarySchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  summary: { type: Object, required: true },
  status: { type: String, enum: ['draft', 'verified'], default: 'draft' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ClinicalSummary', ClinicalSummarySchema);
