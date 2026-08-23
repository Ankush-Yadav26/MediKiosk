const mongoose = require('mongoose');

const ClinicalSummarySchema = new mongoose.Schema({
  patientId: { type: String, required: true },
  // summary stores evidence-linked format: { fieldName: { value, source } }
  summary: { type: Object, required: true },
  // History completeness at time of summary generation
  completenessScore: { type: Number, default: 0 },
  missingFields: [{ type: String }],
  status: { type: String, enum: ['draft', 'verified'], default: 'draft' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ClinicalSummary', ClinicalSummarySchema);
