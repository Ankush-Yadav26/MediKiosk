const mongoose = require('mongoose');

const DocumentExtractionSchema = new mongoose.Schema({
  documentId: { type: String, required: true },
  diagnoses: [{ type: String }],
  medications: [{
    name: String,
    dose: String,
    frequency: String
  }],
  labResults: [{
    test: String,
    value: String, // String to accommodate 9.2 or similar
    unit: String,
    referenceRange: String
  }],
  procedures: [{ type: String }],
  confidence: { type: Object, default: {} },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DocumentExtraction', DocumentExtractionSchema);
